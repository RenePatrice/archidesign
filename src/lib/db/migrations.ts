/**
 * Schema migrations, applied in order and recorded in `schema_migrations`.
 * Plain PostgreSQL (≥ 13) — the same SQL runs on a hosted PostgreSQL and on
 * the embedded PGlite used in local development. Never edit an applied
 * migration: add a new one.
 */

export const migrations: { id: string; sql: string }[] = [
  {
    id: "001_init",
    sql: /* sql */ `
-- ---------------------------------------------------------------- users & sessions
CREATE TYPE app_role AS ENUM ('super_admin','admin','commercial','formations','boutique','editeur','client');

CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email          text NOT NULL,
  password_hash  text NOT NULL,
  full_name      text,
  role           app_role NOT NULL DEFAULT 'client',
  active         boolean NOT NULL DEFAULT true,
  last_login_at  timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_key ON users (lower(email));

-- session id = SHA-256 of the random cookie token (the token itself is never stored)
CREATE TABLE sessions (
  id          text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL,
  user_agent  text
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

-- ---------------------------------------------------------------- files (stored in the database)
CREATE TABLE files (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket      text NOT NULL CHECK (bucket IN ('attachments','media')),
  file_name   text NOT NULL,
  mime_type   text NOT NULL,
  size_bytes  integer NOT NULL CHECK (size_bytes > 0),
  data        bytea NOT NULL,
  created_by  uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- devis
CREATE TYPE quote_status AS ENUM ('nouveau','en_cours','devis_envoye','accepte','refuse','archive');

CREATE TABLE quote_requests (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number   text NOT NULL UNIQUE CHECK (tracking_number ~ '^AD-[0-9]{4}-[A-Z0-9]{6}$'),
  pole              text NOT NULL,
  service           text,
  project_type      text,
  description       text NOT NULL CHECK (char_length(description) BETWEEN 20 AND 5000),
  location          text,
  budget            text,
  timeline          text,
  full_name         text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email             text NOT NULL CHECK (char_length(email) <= 200),
  phone             text NOT NULL CHECK (char_length(phone) <= 40),
  company           text,
  preferred_contact text CHECK (preferred_contact IN ('email','telephone','whatsapp')),
  consent           boolean NOT NULL CHECK (consent),
  consent_at        timestamptz NOT NULL DEFAULT now(),
  status            quote_status NOT NULL DEFAULT 'nouveau',
  assigned_to       uuid REFERENCES users (id) ON DELETE SET NULL,
  internal_notes    text,
  client_id         uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX quote_requests_status_idx ON quote_requests (status, created_at DESC);

CREATE TABLE quote_attachments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id    uuid NOT NULL REFERENCES quote_requests (id) ON DELETE CASCADE,
  file_id     uuid REFERENCES files (id) ON DELETE SET NULL,
  file_name   text NOT NULL,
  size_bytes  integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  mime_type   text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX quote_attachments_quote_idx ON quote_attachments (quote_id);

CREATE TABLE quote_status_history (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  quote_id    uuid NOT NULL REFERENCES quote_requests (id) ON DELETE CASCADE,
  status      quote_status NOT NULL,
  changed_by  uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- messages
CREATE TYPE message_status AS ENUM ('nouveau','lu','traite','archive');

CREATE TABLE contact_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email       text NOT NULL CHECK (char_length(email) <= 200),
  phone       text CHECK (char_length(phone) <= 40),
  subject     text NOT NULL CHECK (char_length(subject) BETWEEN 2 AND 160),
  message     text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 5000),
  consent     boolean NOT NULL CHECK (consent),
  status      message_status NOT NULL DEFAULT 'nouveau',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contact_messages_status_idx ON contact_messages (status, created_at DESC);

-- ---------------------------------------------------------------- content
CREATE TABLE projects (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text NOT NULL,
  category     text NOT NULL CHECK (category IN ('architecture','construction','design-interieur','peinture','mobilier','impression','graphisme','calligraphie','dessin-art')),
  location     text,
  year         integer CHECK (year BETWEEN 1990 AND 2100),
  summary      text NOT NULL,
  description  text NOT NULL DEFAULT '',
  steps        jsonb NOT NULL DEFAULT '[]'::jsonb,
  result       text,
  cover_url    text,
  gallery      jsonb NOT NULL DEFAULT '[]'::jsonb,
  before_url   text,
  after_url    text,
  featured     boolean NOT NULL DEFAULT false,
  published    boolean NOT NULL DEFAULT false,
  sort_order   integer NOT NULL DEFAULT 0,
  created_by   uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE news_posts (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text NOT NULL,
  excerpt       text NOT NULL,
  category      text NOT NULL DEFAULT 'entreprise',
  body          text NOT NULL DEFAULT '',
  cover_url     text,
  published     boolean NOT NULL DEFAULT false,
  published_at  timestamptz,
  created_by    uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- authentic testimonials only, published after moderation and written consent
CREATE TABLE testimonials (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name        text NOT NULL,
  author_role        text,
  content            text NOT NULL CHECK (char_length(content) BETWEEN 10 AND 1200),
  consent_confirmed  boolean NOT NULL DEFAULT false,
  published          boolean NOT NULL DEFAULT false CHECK (NOT published OR consent_confirmed),
  sort_order         integer NOT NULL DEFAULT 0,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- audit & rate limiting
CREATE TABLE audit_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id    uuid REFERENCES users (id) ON DELETE SET NULL,
  action      text NOT NULL,
  entity      text NOT NULL,
  entity_id   text,
  details     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_created_idx ON audit_log (created_at DESC);

CREATE TABLE rate_limits (
  key           text PRIMARY KEY,
  window_start  timestamptz NOT NULL,
  hits          integer NOT NULL
);

-- ================================================================ NIVEAU 2 / 3 (prepared, no UI yet)
CREATE TABLE product_categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  parent_id   uuid REFERENCES product_categories (id) ON DELETE SET NULL,
  sort_order  integer NOT NULL DEFAULT 0
);
CREATE TABLE products (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE,
  title        text NOT NULL,
  category_id  uuid REFERENCES product_categories (id) ON DELETE SET NULL,
  description  text NOT NULL DEFAULT '',
  price_gnf    bigint CHECK (price_gnf >= 0),
  stock        integer NOT NULL DEFAULT 0,
  stock_alert  integer NOT NULL DEFAULT 0,
  images       jsonb NOT NULL DEFAULT '[]'::jsonb,
  attributes   jsonb NOT NULL DEFAULT '{}'::jsonb,
  published    boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE TYPE order_status AS ENUM ('en_attente','confirmee','payee','expediee','livree','annulee');
CREATE TABLE orders (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number    text NOT NULL UNIQUE,
  client_id       uuid REFERENCES users (id) ON DELETE SET NULL,
  full_name       text NOT NULL,
  email           text NOT NULL,
  phone           text NOT NULL,
  delivery        jsonb NOT NULL DEFAULT '{}'::jsonb,
  total_gnf       bigint NOT NULL DEFAULT 0,
  status          order_status NOT NULL DEFAULT 'en_attente',
  payment_method  text,
  payment_ref     text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE order_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id  uuid REFERENCES products (id) ON DELETE SET NULL,
  title       text NOT NULL,
  unit_price  bigint NOT NULL,
  quantity    integer NOT NULL CHECK (quantity > 0)
);
CREATE TABLE trainings (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  summary     text NOT NULL DEFAULT '',
  program     jsonb NOT NULL DEFAULT '[]'::jsonb,
  duration    text,
  price_gnf   bigint,
  admission   text,
  published   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE training_sessions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_id  uuid NOT NULL REFERENCES trainings (id) ON DELETE CASCADE,
  starts_on    date NOT NULL,
  ends_on      date,
  seats        integer,
  location     text,
  status       text NOT NULL DEFAULT 'planifiee'
);
CREATE TYPE enrollment_status AS ENUM ('preinscrit','inscrit','en_cours','termine','annule');
CREATE TABLE enrollments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       uuid REFERENCES training_sessions (id) ON DELETE SET NULL,
  training_id      uuid REFERENCES trainings (id) ON DELETE SET NULL,
  client_id        uuid REFERENCES users (id) ON DELETE SET NULL,
  full_name        text NOT NULL,
  email            text NOT NULL,
  phone            text NOT NULL,
  status           enrollment_status NOT NULL DEFAULT 'preinscrit',
  attendance       jsonb NOT NULL DEFAULT '[]'::jsonb,
  certificate_url  text,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE TYPE project_stage AS ENUM ('etude','conception','validation','realisation','livraison');
CREATE TABLE client_projects (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id   uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  quote_id    uuid REFERENCES quote_requests (id) ON DELETE SET NULL,
  title       text NOT NULL,
  stage       project_stage NOT NULL DEFAULT 'etude',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE client_project_updates (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  uuid NOT NULL REFERENCES client_projects (id) ON DELETE CASCADE,
  stage       project_stage NOT NULL,
  message     text NOT NULL,
  author_id   uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title       text NOT NULL,
  body        text,
  link        text,
  read_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
`,
  },
  {
    id: "002_shop_trainings",
    sql: /* sql */ `
-- ---------------------------------------------------------------- boutique
ALTER TABLE products ADD COLUMN unit text;
ALTER TABLE products ADD COLUMN featured boolean NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

INSERT INTO product_categories (slug, title, sort_order) VALUES
  ('peinture-decoration', 'Peinture et décoration', 1),
  ('materiels-construction', 'Matériels de construction', 2),
  ('materiels-impression', 'Matériels d’impression', 3)
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE orders ADD COLUMN delivery_mode text NOT NULL DEFAULT 'retrait' CHECK (delivery_mode IN ('retrait','livraison'));
ALTER TABLE orders ADD COLUMN address text;
ALTER TABLE orders ADD COLUMN city text;
ALTER TABLE orders ADD COLUMN notes text;
ALTER TABLE orders ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE order_items ADD COLUMN product_slug text;
CREATE INDEX orders_status_idx ON orders (status, created_at DESC);

-- ---------------------------------------------------------------- formations
ALTER TABLE trainings ADD COLUMN level text;
ALTER TABLE trainings ADD COLUMN format text;
ALTER TABLE trainings ADD COLUMN audience text;
ALTER TABLE trainings ADD COLUMN image_url text;
ALTER TABLE trainings ADD COLUMN outcomes jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE trainings ADD COLUMN requirements jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE trainings ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

ALTER TABLE training_sessions ADD COLUMN schedule text;
ALTER TABLE training_sessions ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE enrollments ADD COLUMN training_slug text;
ALTER TABLE enrollments ADD COLUMN message text;
CREATE INDEX enrollments_status_idx ON enrollments (status, created_at DESC);
`,
  },
  {
    id: "003_training_details",
    sql: /* sql */ `
ALTER TABLE trainings ADD COLUMN description text NOT NULL DEFAULT '';
ALTER TABLE trainings ADD COLUMN theme text;
CREATE INDEX training_sessions_starts_idx ON training_sessions (starts_on);
`,
  },
];
