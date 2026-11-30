import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import { ATTACHMENTS_DIR, mutate, readDb, safeJoin, sign } from "@/lib/local/store";
import { localAdmin } from "@/lib/local/auth";
import { RepoError, type NewsRow, type ProjectRow, type QuoteRow, type Repo, type TestimonialRow } from "./types";

const now = () => new Date().toISOString();
const byCreatedDesc = <T extends { created_at: string }>(a: T, b: T) => b.created_at.localeCompare(a.created_at);

function sortProjects(rows: ProjectRow[]) {
  return [...rows].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at),
  );
}
const sortNews = (rows: NewsRow[]) =>
  [...rows].sort((a, b) => (b.published_at ?? b.created_at).localeCompare(a.published_at ?? a.created_at));
const sortTestimonials = (rows: TestimonialRow[]) =>
  [...rows].sort((a, b) => a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at));

function signedUrl(route: string, path: string, ttlSeconds: number) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = sign(`${route}:${path}:${exp}`);
  return { url: `/api/local/${route}?${new URLSearchParams({ path, exp: String(exp), sig })}`, token: sig };
}

function assertUniqueSlug(rows: { id: string; slug: string }[], id: string | null, slug: string) {
  if (rows.some((r) => r.slug === slug && r.id !== id)) throw new RepoError("duplicate");
}

export const localRepo: Repo = {
  // ------------------------------------------------------------ public
  async publishedProjects() {
    return sortProjects((await readDb()).projects.filter((p) => p.published));
  },
  async publishedNews() {
    return sortNews((await readDb()).news_posts.filter((p) => p.published));
  },
  async publishedTestimonials() {
    return sortTestimonials((await readDb()).testimonials.filter((t) => t.published)).slice(0, 12);
  },
  async insertQuote(input, makeTracking) {
    return mutate((db) => {
      let tracking = makeTracking();
      while (db.quote_requests.some((q) => q.tracking_number === tracking)) tracking = makeTracking();
      const t = now();
      const row: QuoteRow = {
        ...input,
        id: randomUUID(),
        tracking_number: tracking,
        consent_at: t,
        status: "nouveau",
        internal_notes: null,
        created_at: t,
        updated_at: t,
      };
      db.quote_requests.push(row);
      return row;
    });
  },
  async createAttachmentUpload(quoteId, path, file) {
    await mutate((db) => {
      db.quote_attachments.push({
        id: randomUUID(),
        quote_id: quoteId,
        path,
        file_name: file.name.slice(0, 200),
        size_bytes: file.size,
        mime_type: file.type,
        created_at: now(),
      });
    });
    const { url, token } = signedUrl("upload", path, 2 * 3600);
    return { path, token, name: file.name, url };
  },
  async insertMessage(input) {
    await mutate((db) => {
      db.contact_messages.push({ ...input, id: randomUUID(), consent: true, status: "nouveau", created_at: now() });
    });
  },
  async quoteByTracking(tn) {
    return (await readDb()).quote_requests.find((q) => q.tracking_number === tn) ?? null;
  },

  // ------------------------------------------------------------ devis
  async countQuotes(status) {
    return (await readDb()).quote_requests.filter((q) => q.status === status).length;
  },
  async countMessages(status) {
    return (await readDb()).contact_messages.filter((m) => m.status === status).length;
  },
  async countPublished(table) {
    const db = await readDb();
    return (db[table] as { published: boolean }[]).filter((r) => r.published).length;
  },
  async listQuotes({ status, q, limit }) {
    const needle = q.toLowerCase();
    const rows = (await readDb()).quote_requests
      .filter((r) => (status ? r.status === status : r.status !== "archive"))
      .filter((r) => !needle || [r.tracking_number, r.full_name, r.email].some((v) => v.toLowerCase().includes(needle)))
      .sort(byCreatedDesc);
    return { rows: rows.slice(0, limit), count: rows.length };
  },
  async getQuote(id) {
    return (await readDb()).quote_requests.find((q) => q.id === id) ?? null;
  },
  async listAttachments(quoteId) {
    return (await readDb()).quote_attachments.filter((a) => a.quote_id === quoteId).sort((a, b) => a.created_at.localeCompare(b.created_at));
  },
  async listHistory(quoteId) {
    return (await readDb()).quote_status_history
      .filter((h) => h.quote_id === quoteId)
      .sort(byCreatedDesc)
      .map(({ status, created_at }) => ({ status, created_at }));
  },
  async updateQuote(id, patch, actorId) {
    return mutate((db) => {
      const q = db.quote_requests.find((r) => r.id === id);
      if (!q) throw new RepoError("failed");
      const previous = q.status;
      Object.assign(q, patch, { updated_at: now() });
      if (previous !== patch.status) {
        db.quote_status_history.push({ quote_id: id, status: patch.status, changed_by: actorId, created_at: now() });
      }
      return { previous };
    });
  },
  async deleteQuote(id) {
    const paths = await mutate((db) => {
      const files = db.quote_attachments.filter((a) => a.quote_id === id).map((a) => a.path);
      db.quote_requests = db.quote_requests.filter((q) => q.id !== id);
      db.quote_attachments = db.quote_attachments.filter((a) => a.quote_id !== id);
      db.quote_status_history = db.quote_status_history.filter((h) => h.quote_id !== id);
      return files;
    });
    for (const p of paths) await fs.rm(safeJoin(ATTACHMENTS_DIR, p), { force: true });
  },
  async attachmentUrl(path) {
    try {
      await fs.access(safeJoin(ATTACHMENTS_DIR, path));
    } catch {
      return null;
    }
    return signedUrl("attachment", path, 300).url;
  },

  // ------------------------------------------------------------ messages
  async listMessages(status) {
    return (await readDb()).contact_messages
      .filter((m) => (status ? m.status === status : m.status !== "archive"))
      .sort(byCreatedDesc)
      .slice(0, 100);
  },
  async updateMessageStatus(id, status) {
    await mutate((db) => {
      const m = db.contact_messages.find((r) => r.id === id);
      if (!m) throw new RepoError("failed");
      m.status = status;
    });
  },

  // ------------------------------------------------------------ réalisations
  async listProjects() {
    return [...(await readDb()).projects].sort((a, b) => a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at));
  },
  async getProject(id) {
    return (await readDb()).projects.find((p) => p.id === id) ?? null;
  },
  async saveProject(id, input) {
    return mutate((db) => {
      assertUniqueSlug(db.projects, id, input.slug);
      const t = now();
      if (id) {
        const p = db.projects.find((r) => r.id === id);
        if (!p) throw new RepoError("failed");
        Object.assign(p, input, { updated_at: t });
        return id;
      }
      const newId = randomUUID();
      db.projects.push({ ...input, id: newId, created_at: t, updated_at: t });
      return newId;
    });
  },
  async deleteProject(id) {
    await mutate((db) => {
      db.projects = db.projects.filter((p) => p.id !== id);
    });
  },

  // ------------------------------------------------------------ actualités
  async listNews() {
    return [...(await readDb()).news_posts].sort(byCreatedDesc);
  },
  async getNews(id) {
    return (await readDb()).news_posts.find((p) => p.id === id) ?? null;
  },
  async saveNews(id, input) {
    return mutate((db) => {
      assertUniqueSlug(db.news_posts, id, input.slug);
      const t = now();
      if (id) {
        const p = db.news_posts.find((r) => r.id === id);
        if (!p) throw new RepoError("failed");
        Object.assign(p, input, { updated_at: t });
        return id;
      }
      const newId = randomUUID();
      db.news_posts.push({ ...input, id: newId, created_at: t, updated_at: t });
      return newId;
    });
  },
  async deleteNews(id) {
    await mutate((db) => {
      db.news_posts = db.news_posts.filter((p) => p.id !== id);
    });
  },

  // ------------------------------------------------------------ témoignages
  async listTestimonials() {
    return sortTestimonials((await readDb()).testimonials);
  },
  async getTestimonial(id) {
    return (await readDb()).testimonials.find((t) => t.id === id) ?? null;
  },
  async saveTestimonial(id, input) {
    return mutate((db) => {
      const t = now();
      if (id) {
        const row = db.testimonials.find((r) => r.id === id);
        if (!row) throw new RepoError("failed");
        Object.assign(row, input, { updated_at: t });
        return id;
      }
      const newId = randomUUID();
      db.testimonials.push({ ...input, id: newId, created_at: t, updated_at: t });
      return newId;
    });
  },
  async deleteTestimonial(id) {
    await mutate((db) => {
      db.testimonials = db.testimonials.filter((t) => t.id !== id);
    });
  },

  // ------------------------------------------------------------ utilisateurs & audit
  async listProfiles() {
    const a = localAdmin();
    return [{ id: a.id, full_name: a.fullName, email: a.email, role: a.role, created_at: new Date(0).toISOString() }];
  },
  async updateProfileRole() {
    throw new RepoError("unavailable", "En mode local, le rôle se règle avec LOCAL_ADMIN_ROLE dans .env.local.");
  },
  async audit({ actorId, action, entity, entityId, details }) {
    await mutate((db) => {
      const id = (db.audit_log.at(-1)?.id ?? 0) + 1;
      db.audit_log.push({ id, actor_id: actorId, action, entity, entity_id: entityId, details: details ?? {}, created_at: now() });
      if (db.audit_log.length > 1000) db.audit_log = db.audit_log.slice(-1000);
    });
  },
  async listAudit(limit) {
    const a = localAdmin();
    return [...(await readDb()).audit_log]
      .reverse()
      .slice(0, limit)
      .map((r) => ({ ...r, actor_name: r.actor_id === a.id ? a.fullName : null }));
  },
};
