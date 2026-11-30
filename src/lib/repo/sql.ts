import "server-only";
import { getDb } from "@/lib/db";
import {
  RepoError,
  type AttachmentRow,
  type AuditRow,
  type HistoryRow,
  type MessageRow,
  type NewsRow,
  type ProjectRow,
  type QuoteRow,
  type Repo,
  type StoredFile,
  type TestimonialRow,
  type UserRow,
} from "./types";

/**
 * Single storage implementation in plain SQL — runs on PostgreSQL in
 * production and on embedded PGlite in development. Authorisation is done by
 * the callers (server actions / pages check the staff role first).
 */

const q = async <T extends Record<string, unknown>>(sql: string, params: unknown[] = []) => (await getDb()).query<T>(sql, params);

const QUOTE_COLS = `id, tracking_number, pole, service, project_type, description, location, budget, timeline, full_name, email, phone,
  company, preferred_contact, consent, consent_at, status::text AS status, internal_notes, created_at, updated_at`;

function wrap(e: unknown, where: string): never {
  const code = (e as { code?: string }).code;
  console.error(`[repo:${where}]`, (e as Error).message);
  throw new RepoError(code === "23505" ? "duplicate" : "failed", (e as Error).message);
}

const json = (v: unknown) => JSON.stringify(v ?? []);

async function upsert(table: string, id: string | null, data: Record<string, unknown>, jsonCols: string[] = []): Promise<string> {
  const cols = Object.keys(data);
  const values = cols.map((c) => (jsonCols.includes(c) ? json(data[c]) : data[c]));
  const cast = (c: string, i: number) => `$${i + 1}${jsonCols.includes(c) ? "::jsonb" : ""}`;
  try {
    if (id) {
      const set = cols.map((c, i) => `${c} = ${cast(c, i)}`).join(", ");
      const rows = await q<{ id: string }>(`UPDATE ${table} SET ${set}, updated_at = now() WHERE id = $${cols.length + 1} RETURNING id`, [...values, id]);
      if (!rows[0]) throw new RepoError("failed", "not found");
      return rows[0].id;
    }
    const rows = await q<{ id: string }>(
      `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(cast).join(", ")}) RETURNING id`,
      values,
    );
    return rows[0].id;
  } catch (e) {
    if (e instanceof RepoError) throw e;
    wrap(e, `save:${table}`);
  }
}

export const sqlRepo: Omit<Repo, keyof typeof import("./sql-commerce").commerceRepo> = {
  // ------------------------------------------------------------ public
  async publishedProjects() {
    return q<ProjectRow>(`SELECT * FROM projects WHERE published ORDER BY featured DESC, sort_order, created_at DESC`);
  },
  async publishedNews() {
    return q<NewsRow>(`SELECT * FROM news_posts WHERE published ORDER BY published_at DESC NULLS LAST, created_at DESC`);
  },
  async publishedTestimonials() {
    return q<TestimonialRow>(`SELECT * FROM testimonials WHERE published ORDER BY sort_order, created_at DESC LIMIT 12`);
  },
  async insertQuote(input, makeTracking) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const rows = await q<QuoteRow>(
          `INSERT INTO quote_requests (tracking_number, pole, service, project_type, description, location, budget, timeline,
             full_name, email, phone, company, preferred_contact, consent)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING ${QUOTE_COLS}`,
          [
            makeTracking(),
            input.pole,
            input.service,
            input.project_type,
            input.description,
            input.location,
            input.budget,
            input.timeline,
            input.full_name,
            input.email,
            input.phone,
            input.company,
            input.preferred_contact,
            input.consent,
          ],
        );
        return rows[0];
      } catch (e) {
        if ((e as { code?: string }).code !== "23505") wrap(e, "insertQuote");
      }
    }
    throw new RepoError("failed", "tracking number collision");
  },
  async createAttachment(quoteId, file) {
    const rows = await q<{ id: string }>(
      `INSERT INTO quote_attachments (quote_id, file_name, size_bytes, mime_type) VALUES ($1,$2,$3,$4) RETURNING id`,
      [quoteId, file.name.slice(0, 200), file.size, file.type],
    );
    return rows[0].id;
  },
  async attachmentMeta(id) {
    return (await q<AttachmentRow>(`SELECT * FROM quote_attachments WHERE id = $1`, [id]))[0] ?? null;
  },
  async storeAttachmentFile(id, data) {
    await (await getDb()).transaction(async (tx) => {
      const [att] = await tx.query<AttachmentRow>(`SELECT * FROM quote_attachments WHERE id = $1 FOR UPDATE`, [id]);
      if (!att) throw new RepoError("failed", "attachment not found");
      if (att.file_id) return; // single use
      const [file] = await tx.query<{ id: string }>(
        `INSERT INTO files (bucket, file_name, mime_type, size_bytes, data) VALUES ('attachments',$1,$2,$3,$4) RETURNING id`,
        [att.file_name, att.mime_type, data.byteLength, data],
      );
      await tx.query(`UPDATE quote_attachments SET file_id = $1 WHERE id = $2`, [file.id, id]);
    });
  },
  async insertMessage(input) {
    try {
      await q(`INSERT INTO contact_messages (full_name, email, phone, subject, message, consent) VALUES ($1,$2,$3,$4,$5,true)`, [
        input.full_name,
        input.email,
        input.phone,
        input.subject,
        input.message,
      ]);
    } catch (e) {
      wrap(e, "insertMessage");
    }
  },
  async quoteByTracking(tn) {
    return (await q<QuoteRow>(`SELECT ${QUOTE_COLS} FROM quote_requests WHERE tracking_number = $1`, [tn]))[0] ?? null;
  },
  async hitRateLimit(key, max, windowSeconds) {
    const rows = await q<{ hits: number }>(
      `INSERT INTO rate_limits AS r (key, window_start, hits) VALUES ($1, now(), 1)
       ON CONFLICT (key) DO UPDATE SET
         hits = CASE WHEN r.window_start < now() - make_interval(secs => $2) THEN 1 ELSE r.hits + 1 END,
         window_start = CASE WHEN r.window_start < now() - make_interval(secs => $2) THEN now() ELSE r.window_start END
       RETURNING hits`,
      [key, windowSeconds],
    );
    return rows[0].hits <= max;
  },
  async mediaFile(id) {
    return (await q<StoredFile>(`SELECT file_name, mime_type, data FROM files WHERE id = $1 AND bucket = 'media'`, [id]))[0] ?? null;
  },

  // ------------------------------------------------------------ devis
  async countQuotes(status) {
    return (await q<{ n: number }>(`SELECT count(*)::int AS n FROM quote_requests WHERE status = $1::quote_status`, [status]))[0].n;
  },
  async countMessages(status) {
    return (await q<{ n: number }>(`SELECT count(*)::int AS n FROM contact_messages WHERE status = $1::message_status`, [status]))[0].n;
  },
  async countPublished(table) {
    const t = ({ projects: "projects", news_posts: "news_posts", testimonials: "testimonials" } as const)[table];
    return (await q<{ n: number }>(`SELECT count(*)::int AS n FROM ${t} WHERE published`))[0].n;
  },
  async quotesPerWeek(weeks) {
    return q<{ week: string; count: number }>(
      `SELECT to_char(w, 'YYYY-MM-DD') AS week, count(r.id)::int AS count
         FROM generate_series(date_trunc('week', now()) - make_interval(weeks => $1 - 1), date_trunc('week', now()), interval '1 week') AS w
         LEFT JOIN quote_requests r ON date_trunc('week', r.created_at) = w
        GROUP BY w ORDER BY w`,
      [weeks],
    );
  },
  async quotesPerPole() {
    return q<{ pole: string; count: number }>(`SELECT pole, count(*)::int AS count FROM quote_requests GROUP BY pole ORDER BY count DESC`);
  },
  async listQuotes({ status, q: search, limit }) {
    const where: string[] = [];
    const params: unknown[] = [];
    if (status) {
      params.push(status);
      where.push(`status = $${params.length}::quote_status`);
    } else where.push(`status <> 'archive'`);
    if (search) {
      params.push(`%${search.replace(/[%_\\]/g, (m) => `\\${m}`)}%`);
      const i = params.length;
      where.push(`(tracking_number ILIKE $${i} OR full_name ILIKE $${i} OR email ILIKE $${i})`);
    }
    const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const [{ n }] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM quote_requests ${w}`, params);
    const rows = await q<QuoteRow>(`SELECT ${QUOTE_COLS} FROM quote_requests ${w} ORDER BY created_at DESC LIMIT ${Math.min(Math.max(limit, 1), 2000)}`, params);
    return { rows, count: n };
  },
  async getQuote(id) {
    return (await q<QuoteRow>(`SELECT ${QUOTE_COLS} FROM quote_requests WHERE id = $1`, [id]))[0] ?? null;
  },
  async listAttachments(quoteId) {
    return q<AttachmentRow>(`SELECT * FROM quote_attachments WHERE quote_id = $1 ORDER BY created_at`, [quoteId]);
  },
  async attachmentFile(id) {
    return (
      (
        await q<StoredFile>(
          `SELECT a.file_name, a.mime_type, f.data FROM quote_attachments a JOIN files f ON f.id = a.file_id WHERE a.id = $1`,
          [id],
        )
      )[0] ?? null
    );
  },
  async listHistory(quoteId) {
    return q<HistoryRow>(`SELECT status::text AS status, created_at FROM quote_status_history WHERE quote_id = $1 ORDER BY created_at DESC`, [quoteId]);
  },
  async updateQuote(id, patch, actorId) {
    return (await getDb()).transaction(async (tx) => {
      const [before] = await tx.query<{ status: string }>(`SELECT status::text AS status FROM quote_requests WHERE id = $1 FOR UPDATE`, [id]);
      if (!before) throw new RepoError("failed", "not found");
      await tx.query(`UPDATE quote_requests SET status = $1::quote_status, internal_notes = $2, updated_at = now() WHERE id = $3`, [
        patch.status,
        patch.internal_notes,
        id,
      ]);
      if (before.status !== patch.status) {
        await tx.query(`INSERT INTO quote_status_history (quote_id, status, changed_by) VALUES ($1, $2::quote_status, $3)`, [id, patch.status, actorId]);
      }
      return { previous: before.status };
    });
  },
  async deleteQuote(id) {
    await (await getDb()).transaction(async (tx) => {
      const files = await tx.query<{ file_id: string | null }>(`SELECT file_id FROM quote_attachments WHERE quote_id = $1`, [id]);
      await tx.query(`DELETE FROM quote_requests WHERE id = $1`, [id]);
      const ids = files.map((f) => f.file_id).filter(Boolean);
      if (ids.length) await tx.query(`DELETE FROM files WHERE id = ANY($1::uuid[])`, [ids]);
    });
  },

  // ------------------------------------------------------------ messages
  async listMessages(status) {
    return status
      ? q<MessageRow>(`SELECT * FROM contact_messages WHERE status = $1::message_status ORDER BY created_at DESC LIMIT 500`, [status])
      : q<MessageRow>(`SELECT * FROM contact_messages WHERE status <> 'archive' ORDER BY created_at DESC LIMIT 500`);
  },
  async getMessage(id) {
    return (await q<MessageRow>(`SELECT * FROM contact_messages WHERE id = $1`, [id]))[0] ?? null;
  },
  async updateMessageStatus(id, status) {
    await q(`UPDATE contact_messages SET status = $1::message_status WHERE id = $2`, [status, id]);
  },

  // ------------------------------------------------------------ media
  async saveMedia(file, actorId) {
    const rows = await q<{ id: string }>(
      `INSERT INTO files (bucket, file_name, mime_type, size_bytes, data, created_by) VALUES ('media',$1,$2,$3,$4,$5) RETURNING id`,
      [file.name.slice(0, 200), file.type, file.data.byteLength, file.data, actorId],
    );
    return rows[0].id;
  },

  // ------------------------------------------------------------ réalisations
  async listProjects() {
    return q<ProjectRow>(`SELECT * FROM projects ORDER BY sort_order, created_at DESC`);
  },
  async getProject(id) {
    return (await q<ProjectRow>(`SELECT * FROM projects WHERE id = $1`, [id]))[0] ?? null;
  },
  async saveProject(id, input, actorId) {
    return upsert("projects", id, id ? { ...input } : { ...input, created_by: actorId }, ["steps", "gallery"]);
  },
  async deleteProject(id) {
    await q(`DELETE FROM projects WHERE id = $1`, [id]);
  },

  // ------------------------------------------------------------ actualités
  async listNews() {
    return q<NewsRow>(`SELECT * FROM news_posts ORDER BY created_at DESC`);
  },
  async getNews(id) {
    return (await q<NewsRow>(`SELECT * FROM news_posts WHERE id = $1`, [id]))[0] ?? null;
  },
  async saveNews(id, input, actorId) {
    return upsert("news_posts", id, id ? { ...input } : { ...input, created_by: actorId });
  },
  async deleteNews(id) {
    await q(`DELETE FROM news_posts WHERE id = $1`, [id]);
  },

  // ------------------------------------------------------------ témoignages
  async listTestimonials() {
    return q<TestimonialRow>(`SELECT * FROM testimonials ORDER BY sort_order, created_at DESC`);
  },
  async getTestimonial(id) {
    return (await q<TestimonialRow>(`SELECT * FROM testimonials WHERE id = $1`, [id]))[0] ?? null;
  },
  async saveTestimonial(id, input) {
    return upsert("testimonials", id, { ...input });
  },
  async deleteTestimonial(id) {
    await q(`DELETE FROM testimonials WHERE id = $1`, [id]);
  },

  // ------------------------------------------------------------ utilisateurs
  async listUsers() {
    return q<UserRow>(`SELECT id, email, full_name, role::text AS role, active, last_login_at, created_at FROM users ORDER BY created_at`);
  },
  async userForLogin(email) {
    return (
      (
        await q<UserRow & { password_hash: string }>(
          `SELECT id, email, full_name, role::text AS role, active, last_login_at, created_at, password_hash FROM users WHERE lower(email) = lower($1)`,
          [email],
        )
      )[0] ?? null
    );
  },
  async createUser(input) {
    try {
      const rows = await q<{ id: string }>(
        `INSERT INTO users (email, full_name, role, password_hash) VALUES ($1, $2, $3::app_role, $4) RETURNING id`,
        [input.email.toLowerCase(), input.full_name, input.role, input.password_hash],
      );
      return rows[0].id;
    } catch (e) {
      wrap(e, "createUser");
    }
  },
  async updateUser(id, patch) {
    const sets: string[] = [];
    const params: unknown[] = [];
    if (patch.role) {
      params.push(patch.role);
      sets.push(`role = $${params.length}::app_role`);
    }
    if (typeof patch.active === "boolean") {
      params.push(patch.active);
      sets.push(`active = $${params.length}`);
    }
    if (patch.password_hash) {
      params.push(patch.password_hash);
      sets.push(`password_hash = $${params.length}`);
    }
    if (!sets.length) return;
    params.push(id);
    await q(`UPDATE users SET ${sets.join(", ")}, updated_at = now() WHERE id = $${params.length}`, params);
    // deactivating or resetting a password signs the user out everywhere
    if (patch.active === false || patch.password_hash) await q(`DELETE FROM sessions WHERE user_id = $1`, [id]);
  },

  // ------------------------------------------------------------ audit
  async audit({ actorId, action, entity, entityId, details }) {
    try {
      await q(`INSERT INTO audit_log (actor_id, action, entity, entity_id, details) VALUES ($1,$2,$3,$4,$5::jsonb)`, [
        actorId,
        action,
        entity,
        entityId,
        JSON.stringify(details ?? {}),
      ]);
    } catch (e) {
      console.error("[audit]", (e as Error).message);
    }
  },
  async listAudit(limit) {
    return q<AuditRow>(
      `SELECT a.id::text AS id, a.action, a.entity, a.entity_id, a.details, a.created_at, coalesce(u.full_name, u.email) AS actor_name
         FROM audit_log a LEFT JOIN users u ON u.id = a.actor_id
        ORDER BY a.created_at DESC LIMIT $1`,
      [limit],
    );
  },
};
