/**
 * Row shapes returned by the SQL repository. They mirror the tables in
 * src/lib/db/migrations.ts.
 */

export type QuoteRow = {
  id: string;
  tracking_number: string;
  pole: string;
  service: string | null;
  project_type: string | null;
  description: string;
  location: string | null;
  budget: string | null;
  timeline: string | null;
  full_name: string;
  email: string;
  phone: string;
  company: string | null;
  preferred_contact: string | null;
  consent: boolean;
  consent_at: string;
  status: string;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type NewQuote = Omit<QuoteRow, "id" | "tracking_number" | "consent_at" | "status" | "internal_notes" | "created_at" | "updated_at">;

export type AttachmentRow = {
  id: string;
  quote_id: string;
  file_id: string | null;
  file_name: string;
  size_bytes: number;
  mime_type: string;
  created_at: string;
};

export type HistoryRow = { status: string; created_at: string };

export type MessageRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  consent: boolean;
  status: string;
  created_at: string;
};

export type NewMessage = Pick<MessageRow, "full_name" | "email" | "phone" | "subject" | "message">;

export type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  location: string | null;
  year: number | null;
  summary: string;
  description: string;
  steps: { title: string; text: string }[];
  result: string | null;
  cover_url: string | null;
  gallery: { url: string; alt: string }[];
  before_url: string | null;
  after_url: string | null;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProjectInput = Omit<ProjectRow, "id" | "created_at" | "updated_at">;

export type NewsRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  body: string;
  cover_url: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewsInput = Omit<NewsRow, "id" | "created_at" | "updated_at">;

export type TestimonialRow = {
  id: string;
  author_name: string;
  author_role: string | null;
  content: string;
  consent_confirmed: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TestimonialInput = Omit<TestimonialRow, "id" | "created_at" | "updated_at">;

export type UserRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  active: boolean;
  last_login_at: string | null;
  created_at: string;
};

export type StoredFile = { file_name: string; mime_type: string; data: Uint8Array };

export type AuditRow = {
  id: number | string;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
  actor_name: string | null;
};

/** Single-use upload ticket for a devis attachment (signed URL to our upload route). */
export type UploadTicket = { attachmentId: string; name: string; url: string };

export class RepoError extends Error {
  constructor(
    public code: "duplicate" | "failed" | "unavailable",
    message?: string,
  ) {
    super(message ?? code);
  }
}

export type Repo = {
  // ---- public (no session)
  publishedProjects(): Promise<ProjectRow[]>;
  publishedNews(): Promise<NewsRow[]>;
  publishedTestimonials(): Promise<TestimonialRow[]>;
  insertQuote(input: NewQuote, makeTracking: () => string): Promise<QuoteRow>;
  createAttachment(quoteId: string, file: { name: string; size: number; type: string }): Promise<string>;
  attachmentMeta(id: string): Promise<AttachmentRow | null>;
  storeAttachmentFile(id: string, data: Uint8Array): Promise<void>;
  insertMessage(input: NewMessage): Promise<void>;
  quoteByTracking(trackingNumber: string): Promise<QuoteRow | null>;
  hitRateLimit(key: string, max: number, windowSeconds: number): Promise<boolean>;
  mediaFile(id: string): Promise<StoredFile | null>;

  // ---- back-office (caller is authorised by the server action / page)
  countQuotes(status: string): Promise<number>;
  countMessages(status: string): Promise<number>;
  countPublished(table: "projects" | "news_posts" | "testimonials"): Promise<number>;
  quotesPerWeek(weeks: number): Promise<{ week: string; count: number }[]>;
  quotesPerPole(): Promise<{ pole: string; count: number }[]>;
  listQuotes(opts: { status: string | null; q: string; limit: number }): Promise<{ rows: QuoteRow[]; count: number }>;
  getQuote(id: string): Promise<QuoteRow | null>;
  listAttachments(quoteId: string): Promise<AttachmentRow[]>;
  attachmentFile(id: string): Promise<StoredFile | null>;
  listHistory(quoteId: string): Promise<HistoryRow[]>;
  updateQuote(id: string, patch: { status: string; internal_notes: string | null }, actorId: string): Promise<{ previous: string | null }>;
  deleteQuote(id: string): Promise<void>;

  listMessages(status: string | null): Promise<MessageRow[]>;
  getMessage(id: string): Promise<MessageRow | null>;
  updateMessageStatus(id: string, status: string): Promise<void>;

  saveMedia(file: { name: string; type: string; data: Uint8Array }, actorId: string): Promise<string>;

  listProjects(): Promise<ProjectRow[]>;
  getProject(id: string): Promise<ProjectRow | null>;
  saveProject(id: string | null, input: ProjectInput, actorId: string): Promise<string>;
  deleteProject(id: string): Promise<void>;

  listNews(): Promise<NewsRow[]>;
  getNews(id: string): Promise<NewsRow | null>;
  saveNews(id: string | null, input: NewsInput, actorId: string): Promise<string>;
  deleteNews(id: string): Promise<void>;

  listTestimonials(): Promise<TestimonialRow[]>;
  getTestimonial(id: string): Promise<TestimonialRow | null>;
  saveTestimonial(id: string | null, input: TestimonialInput): Promise<string>;
  deleteTestimonial(id: string): Promise<void>;

  listUsers(): Promise<UserRow[]>;
  userForLogin(email: string): Promise<(UserRow & { password_hash: string }) | null>;
  createUser(input: { email: string; full_name: string | null; role: string; password_hash: string }): Promise<string>;
  updateUser(id: string, patch: { role?: string; active?: boolean; password_hash?: string }): Promise<void>;

  audit(entry: { actorId: string; action: string; entity: string; entityId: string | null; details?: Record<string, unknown> }): Promise<void>;
  listAudit(limit: number): Promise<AuditRow[]>;
};
