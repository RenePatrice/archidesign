/**
 * Row shapes shared by both storage back-ends (Supabase and the local
 * development store). They mirror the SQL tables in supabase/migrations.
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
  path: string;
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

export type ProfileRow = { id: string; full_name: string | null; email: string | null; role: string; created_at: string };

export type AuditRow = {
  id: number | string;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
  actor_name: string | null;
};

export type UploadTicket = { path: string; token: string; name: string; url?: string };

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
  createAttachmentUpload(quoteId: string, path: string, file: { name: string; size: number; type: string }): Promise<UploadTicket | null>;
  insertMessage(input: NewMessage): Promise<void>;
  quoteByTracking(trackingNumber: string): Promise<QuoteRow | null>;

  // ---- back-office (caller is authorised; Supabase also enforces RLS)
  countQuotes(status: string): Promise<number>;
  countMessages(status: string): Promise<number>;
  countPublished(table: "projects" | "news_posts" | "testimonials"): Promise<number>;
  listQuotes(opts: { status: string | null; q: string; limit: number }): Promise<{ rows: QuoteRow[]; count: number }>;
  getQuote(id: string): Promise<QuoteRow | null>;
  listAttachments(quoteId: string): Promise<AttachmentRow[]>;
  listHistory(quoteId: string): Promise<HistoryRow[]>;
  updateQuote(id: string, patch: { status: string; internal_notes: string | null }, actorId: string): Promise<{ previous: string | null }>;
  deleteQuote(id: string): Promise<void>;
  attachmentUrl(path: string): Promise<string | null>;

  listMessages(status: string | null): Promise<MessageRow[]>;
  updateMessageStatus(id: string, status: string): Promise<void>;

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

  listProfiles(): Promise<ProfileRow[]>;
  updateProfileRole(id: string, role: string): Promise<void>;

  audit(entry: { actorId: string; action: string; entity: string; entityId: string | null; details?: Record<string, unknown> }): Promise<void>;
  listAudit(limit: number): Promise<AuditRow[]>;
};
