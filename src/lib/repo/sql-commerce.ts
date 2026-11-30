import "server-only";
import { getDb } from "@/lib/db";
import { RepoError, type EnrollmentRow, type OrderItemRow, type OrderRow, type ProductRow, type Repo, type SessionRow, type TrainingRow } from "./types";

/** Shop and training storage (part of the SQL repository). */

const q = async <T extends Record<string, unknown>>(sql: string, params: unknown[] = []) => (await getDb()).query<T>(sql, params);
const json = (v: unknown) => JSON.stringify(v ?? []);

const PRODUCT_SELECT = `
  SELECT p.id, p.slug, p.title, c.slug AS category_slug, c.title AS category_title, p.description,
         p.price_gnf::float8 AS price_gnf, p.stock, p.stock_alert, p.unit, p.images, p.featured, p.published,
         p.sort_order, p.created_at, p.updated_at
    FROM products p LEFT JOIN product_categories c ON c.id = p.category_id`;

const ORDER_SELECT = `
  SELECT o.id, o.order_number, o.full_name, o.email, o.phone, o.delivery_mode, o.address, o.city, o.notes,
         o.total_gnf::float8 AS total_gnf, o.status::text AS status, o.payment_method, o.is_demo, o.created_at, o.updated_at,
         (SELECT coalesce(sum(quantity), 0)::int FROM order_items i WHERE i.order_id = o.id) AS items_count
    FROM orders o`;

const TRAINING_SELECT = `
  SELECT id, slug, title, summary, description, theme, program, duration, price_gnf::float8 AS price_gnf, admission, level, format, audience,
         image_url, outcomes, requirements, published, sort_order, created_at, updated_at
    FROM trainings`;

const SESSION_SELECT = `
  SELECT s.id, s.training_id, t.slug AS training_slug, t.title AS training_title, to_char(s.starts_on, 'YYYY-MM-DD') AS starts_on,
         to_char(s.ends_on, 'YYYY-MM-DD') AS ends_on, s.seats, s.location, s.schedule, s.status,
         (SELECT count(*)::int FROM enrollments e WHERE e.session_id = s.id AND e.status <> 'annule') AS enrolled
    FROM training_sessions s JOIN trainings t ON t.id = s.training_id`;

const ENROLLMENT_SELECT = `
  SELECT e.id, e.training_id, coalesce(t.slug, e.training_slug) AS training_slug, t.title AS training_title, e.session_id,
         to_char(s.starts_on, 'YYYY-MM-DD') AS session_starts_on, e.full_name, e.email, e.phone, e.status::text AS status,
         e.message, e.created_at
    FROM enrollments e
    LEFT JOIN trainings t ON t.id = e.training_id
    LEFT JOIN training_sessions s ON s.id = e.session_id`;

function wrap(e: unknown, where: string): never {
  const code = (e as { code?: string }).code;
  console.error(`[repo:${where}]`, (e as Error).message);
  throw new RepoError(code === "23505" ? "duplicate" : "failed", (e as Error).message);
}

type CommerceRepo = Pick<
  Repo,
  | "publishedProducts"
  | "listProducts"
  | "getProduct"
  | "productsBySlugs"
  | "saveProduct"
  | "deleteProduct"
  | "lowStockProducts"
  | "createOrder"
  | "listOrders"
  | "getOrder"
  | "orderByNumber"
  | "updateOrderStatus"
  | "countOrders"
  | "ordersPerWeek"
  | "publishedTrainings"
  | "listTrainings"
  | "getTraining"
  | "saveTraining"
  | "deleteTraining"
  | "upcomingSessions"
  | "listSessions"
  | "getSession"
  | "getEnrollment"
  | "enrollmentsPerWeek"
  | "countProducts"
  | "saveSession"
  | "deleteSession"
  | "createEnrollment"
  | "listEnrollments"
  | "updateEnrollmentStatus"
  | "countEnrollments"
>;

async function orderWithItems(where: string, value: string) {
  const [order] = await q<OrderRow>(`${ORDER_SELECT} WHERE ${where} = $1`, [value]);
  if (!order) return null;
  const items = await q<OrderItemRow>(
    `SELECT id, title, product_slug, unit_price::float8 AS unit_price, quantity FROM order_items WHERE order_id = $1 ORDER BY title`,
    [order.id],
  );
  return { order, items };
}

export const commerceRepo: CommerceRepo = {
  // ------------------------------------------------------------ produits
  async publishedProducts() {
    return q<ProductRow>(`${PRODUCT_SELECT} WHERE p.published ORDER BY p.featured DESC, p.sort_order, p.title`);
  },
  async listProducts() {
    return q<ProductRow>(`${PRODUCT_SELECT} ORDER BY p.sort_order, p.created_at DESC`);
  },
  async getProduct(id) {
    return (await q<ProductRow>(`${PRODUCT_SELECT} WHERE p.id = $1`, [id]))[0] ?? null;
  },
  async productsBySlugs(slugs) {
    if (!slugs.length) return [];
    return q<ProductRow>(`${PRODUCT_SELECT} WHERE p.slug = ANY($1::text[]) AND p.published`, [slugs]);
  },
  async saveProduct(id, input) {
    const params = [
      input.slug,
      input.title,
      input.category_slug,
      input.description,
      input.price_gnf,
      input.stock,
      input.stock_alert,
      input.unit,
      json(input.images),
      input.featured,
      input.published,
      input.sort_order,
    ];
    const cat = `(SELECT id FROM product_categories WHERE slug = $3)`;
    try {
      if (id) {
        const rows = await q<{ id: string }>(
          `UPDATE products SET slug=$1, title=$2, category_id=${cat}, description=$4, price_gnf=$5, stock=$6, stock_alert=$7,
             unit=$8, images=$9::jsonb, featured=$10, published=$11, sort_order=$12, updated_at=now() WHERE id=$13 RETURNING id`,
          [...params, id],
        );
        if (!rows[0]) throw new RepoError("failed", "not found");
        return rows[0].id;
      }
      const rows = await q<{ id: string }>(
        `INSERT INTO products (slug, title, category_id, description, price_gnf, stock, stock_alert, unit, images, featured, published, sort_order)
         VALUES ($1,$2,${cat},$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12) RETURNING id`,
        params,
      );
      return rows[0].id;
    } catch (e) {
      if (e instanceof RepoError) throw e;
      wrap(e, "saveProduct");
    }
  },
  async deleteProduct(id) {
    await q(`DELETE FROM products WHERE id = $1`, [id]);
  },
  async lowStockProducts() {
    return q<ProductRow>(`${PRODUCT_SELECT} WHERE p.published AND p.stock <= p.stock_alert ORDER BY p.stock`);
  },

  // ------------------------------------------------------------ commandes
  async createOrder(input, makeNumber) {
    const total = input.items.reduce((n, i) => n + i.unit_price * i.quantity, 0);
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await (await getDb()).transaction(async (tx) => {
          const [o] = await tx.query<{ id: string }>(
            `INSERT INTO orders (order_number, full_name, email, phone, delivery_mode, address, city, notes, total_gnf, payment_method, is_demo)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
            [makeNumber(), input.full_name, input.email, input.phone, input.delivery_mode, input.address, input.city, input.notes, total, input.payment_method, input.is_demo],
          );
          for (const it of input.items) {
            await tx.query(
              `INSERT INTO order_items (order_id, product_id, product_slug, title, unit_price, quantity) VALUES ($1,$2,$3,$4,$5,$6)`,
              [o.id, it.product_id, it.slug, it.title, it.unit_price, it.quantity],
            );
            // reserve stock for real catalogue products (never below zero)
            if (it.product_id) await tx.query(`UPDATE products SET stock = greatest(stock - $1, 0) WHERE id = $2`, [it.quantity, it.product_id]);
          }
          const [order] = await tx.query<OrderRow>(`${ORDER_SELECT} WHERE o.id = $1`, [o.id]);
          return order;
        });
      } catch (e) {
        if ((e as { code?: string }).code !== "23505") wrap(e, "createOrder");
      }
    }
    throw new RepoError("failed", "order number collision");
  },
  async listOrders(status) {
    return status
      ? q<OrderRow>(`${ORDER_SELECT} WHERE o.status = $1::order_status ORDER BY o.created_at DESC LIMIT 2000`, [status])
      : q<OrderRow>(`${ORDER_SELECT} ORDER BY o.created_at DESC LIMIT 2000`);
  },
  async getOrder(id) {
    return orderWithItems("o.id", id);
  },
  async orderByNumber(orderNumber) {
    return orderWithItems("o.order_number", orderNumber);
  },
  async updateOrderStatus(id, status) {
    await (await getDb()).transaction(async (tx) => {
      const [prev] = await tx.query<{ status: string }>(`SELECT status::text AS status FROM orders WHERE id = $1 FOR UPDATE`, [id]);
      if (!prev) throw new RepoError("failed", "not found");
      await tx.query(`UPDATE orders SET status = $1::order_status, updated_at = now() WHERE id = $2`, [status, id]);
      // cancelling gives the reserved stock back; un-cancelling reserves it again
      const sign = prev.status !== "annulee" && status === "annulee" ? 1 : prev.status === "annulee" && status !== "annulee" ? -1 : 0;
      if (sign) {
        await tx.query(
          `UPDATE products p SET stock = greatest(p.stock + $1 * i.quantity, 0) FROM order_items i WHERE i.order_id = $2 AND i.product_id = p.id`,
          [sign, id],
        );
      }
    });
  },
  async countOrders(status) {
    return (await q<{ n: number }>(`SELECT count(*)::int AS n FROM orders WHERE status = $1::order_status`, [status]))[0].n;
  },
  async ordersPerWeek(weeks) {
    return q<{ week: string; count: number; total: number }>(
      `SELECT to_char(w, 'YYYY-MM-DD') AS week, count(o.id)::int AS count, coalesce(sum(o.total_gnf), 0)::float8 AS total
         FROM generate_series(date_trunc('week', now()) - make_interval(weeks => $1 - 1), date_trunc('week', now()), interval '1 week') AS w
         LEFT JOIN orders o ON date_trunc('week', o.created_at) = w AND o.status <> 'annulee'
        GROUP BY w ORDER BY w`,
      [weeks],
    );
  },

  // ------------------------------------------------------------ formations
  async publishedTrainings() {
    return q<TrainingRow>(`${TRAINING_SELECT} WHERE published ORDER BY sort_order, title`);
  },
  async listTrainings() {
    return q<TrainingRow>(`${TRAINING_SELECT} ORDER BY sort_order, created_at DESC`);
  },
  async getTraining(id) {
    return (await q<TrainingRow>(`${TRAINING_SELECT} WHERE id = $1`, [id]))[0] ?? null;
  },
  async saveTraining(id, input) {
    const params = [
      input.slug,
      input.title,
      input.summary,
      json(input.program),
      input.duration,
      input.price_gnf,
      input.admission,
      input.level,
      input.format,
      input.audience,
      input.image_url,
      json(input.outcomes),
      json(input.requirements),
      input.published,
      input.sort_order,
      input.description,
      input.theme,
    ];
    try {
      if (id) {
        const rows = await q<{ id: string }>(
          `UPDATE trainings SET description=$16, theme=$17, slug=$1, title=$2, summary=$3, program=$4::jsonb, duration=$5, price_gnf=$6, admission=$7, level=$8,
             format=$9, audience=$10, image_url=$11, outcomes=$12::jsonb, requirements=$13::jsonb, published=$14, sort_order=$15,
             updated_at=now() WHERE id=$18 RETURNING id`,
          [...params, id],
        );
        if (!rows[0]) throw new RepoError("failed", "not found");
        return rows[0].id;
      }
      const rows = await q<{ id: string }>(
        `INSERT INTO trainings (slug, title, summary, program, duration, price_gnf, admission, level, format, audience, image_url, outcomes, requirements, published, sort_order, description, theme)
         VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14,$15,$16,$17) RETURNING id`,
        params,
      );
      return rows[0].id;
    } catch (e) {
      if (e instanceof RepoError) throw e;
      wrap(e, "saveTraining");
    }
  },
  async deleteTraining(id) {
    await q(`DELETE FROM trainings WHERE id = $1`, [id]);
  },
  async upcomingSessions() {
    return q<SessionRow>(`${SESSION_SELECT} WHERE t.published AND s.starts_on >= current_date AND s.status <> 'annulee' ORDER BY s.starts_on`);
  },
  async listSessions(trainingId) {
    return trainingId
      ? q<SessionRow>(`${SESSION_SELECT} WHERE s.training_id = $1 ORDER BY s.starts_on DESC`, [trainingId])
      : q<SessionRow>(`${SESSION_SELECT} ORDER BY s.starts_on DESC`);
  },
  async getSession(id) {
    return (await q<SessionRow>(`${SESSION_SELECT} WHERE s.id = $1`, [id]))[0] ?? null;
  },
  async saveSession(id, input) {
    const params = [input.training_id, input.starts_on, input.ends_on, input.seats, input.location, input.schedule, input.status];
    try {
      if (id) {
        const rows = await q<{ id: string }>(
          `UPDATE training_sessions SET training_id=$1, starts_on=$2::date, ends_on=$3::date, seats=$4, location=$5, schedule=$6, status=$7 WHERE id=$8 RETURNING id`,
          [...params, id],
        );
        if (!rows[0]) throw new RepoError("failed", "not found");
        return rows[0].id;
      }
      const rows = await q<{ id: string }>(
        `INSERT INTO training_sessions (training_id, starts_on, ends_on, seats, location, schedule, status) VALUES ($1,$2::date,$3::date,$4,$5,$6,$7) RETURNING id`,
        params,
      );
      return rows[0].id;
    } catch (e) {
      if (e instanceof RepoError) throw e;
      wrap(e, "saveSession");
    }
  },
  async deleteSession(id) {
    await q(`DELETE FROM training_sessions WHERE id = $1`, [id]);
  },
  async createEnrollment(input) {
    try {
      const rows = await q<{ id: string }>(
        `INSERT INTO enrollments (training_id, training_slug, session_id, full_name, email, phone, message) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [input.training_id, input.training_slug, input.session_id, input.full_name, input.email, input.phone, input.message],
      );
      return rows[0].id;
    } catch (e) {
      wrap(e, "createEnrollment");
    }
  },
  async listEnrollments(status) {
    return status
      ? q<EnrollmentRow>(`${ENROLLMENT_SELECT} WHERE e.status = $1::enrollment_status ORDER BY e.created_at DESC LIMIT 2000`, [status])
      : q<EnrollmentRow>(`${ENROLLMENT_SELECT} ORDER BY e.created_at DESC LIMIT 2000`);
  },
  async getEnrollment(id) {
    return (await q<EnrollmentRow>(`${ENROLLMENT_SELECT} WHERE e.id = $1`, [id]))[0] ?? null;
  },
  async enrollmentsPerWeek(weeks) {
    return q<{ week: string; count: number }>(
      `SELECT to_char(w, 'YYYY-MM-DD') AS week, count(e.id)::int AS count
         FROM generate_series(date_trunc('week', now()) - make_interval(weeks => $1 - 1), date_trunc('week', now()), interval '1 week') AS w
         LEFT JOIN enrollments e ON date_trunc('week', e.created_at) = w
        GROUP BY w ORDER BY w`,
      [weeks],
    );
  },
  async countProducts() {
    const [r] = await q<{ total: number; published: number; out: number; low: number }>(
      `SELECT count(*)::int AS total, count(*) FILTER (WHERE published)::int AS published,
              count(*) FILTER (WHERE published AND stock = 0)::int AS out,
              count(*) FILTER (WHERE published AND stock > 0 AND stock <= stock_alert)::int AS low
         FROM products`,
    );
    return r;
  },
  async updateEnrollmentStatus(id, status) {
    await q(`UPDATE enrollments SET status = $1::enrollment_status WHERE id = $2`, [status, id]);
  },
  async countEnrollments(status) {
    return (await q<{ n: number }>(`SELECT count(*)::int AS n FROM enrollments WHERE status = $1::enrollment_status`, [status]))[0].n;
  },
};
