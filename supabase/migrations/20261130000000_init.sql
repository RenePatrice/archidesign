-- =====================================================================
-- ARCHI-DESIGN GUINÉE — schéma initial
-- Niveau 1 : profils & rôles, demandes de devis, messages, contenus,
--            journal d'audit, limitation de débit, stockage.
-- Niveau 2/3 : tables préparées (boutique, formations, suivi de projet,
--            notifications) — RLS activée, aucune UI pour l'instant.
-- Principe : moindre privilège, appliqué par Row Level Security.
-- Les soumissions publiques (devis, contact, suivi) passent par des
-- Server Actions utilisant la clé service_role côté serveur uniquement :
-- aucune politique d'insertion anonyme n'est ouverte.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Rôles & profils
-- ---------------------------------------------------------------------
create type public.app_role as enum (
  'super_admin', 'admin', 'commercial', 'formations', 'boutique', 'editeur', 'client'
);

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  email       text,
  role        public.app_role not null default 'client',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Rôle de l'utilisateur courant (security definer : évite la récursion RLS)
create or replace function public.current_app_role()
returns public.app_role
language sql stable security definer set search_path = ''
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.has_role(roles public.app_role[])
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select role = any (roles) from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.has_role(array['super_admin','admin','commercial','formations','boutique','editeur']::public.app_role[])
$$;

-- Création automatique du profil (rôle client par défaut)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', null));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Seul un super_admin peut modifier un rôle
create or replace function public.guard_profile_role()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.has_role(array['super_admin']::public.app_role[]) then
    raise exception 'Seul un super administrateur peut modifier un rôle';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

alter table public.profiles enable row level security;

create policy "profiles: lecture de son profil" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: lecture par l'administration" on public.profiles
  for select to authenticated using (public.has_role(array['super_admin','admin']::public.app_role[]));
create policy "profiles: mise à jour de son nom" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: gestion par super_admin" on public.profiles
  for update to authenticated using (public.has_role(array['super_admin']::public.app_role[]));

-- updated_at générique
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Demandes de devis
-- ---------------------------------------------------------------------
create type public.quote_status as enum (
  'nouveau', 'en_cours', 'devis_envoye', 'accepte', 'refuse', 'archive'
);

create table public.quote_requests (
  id                uuid primary key default gen_random_uuid(),
  tracking_number   text not null unique check (tracking_number ~ '^AD-[0-9]{4}-[A-Z0-9]{6}$'),
  pole              text not null,
  service           text,
  project_type      text,
  description       text not null check (char_length(description) between 20 and 5000),
  location          text,
  budget            text,
  timeline          text,
  full_name         text not null check (char_length(full_name) between 2 and 120),
  email             text not null check (char_length(email) <= 200),
  phone             text not null check (char_length(phone) <= 40),
  company           text,
  preferred_contact text check (preferred_contact in ('email','telephone','whatsapp')),
  consent           boolean not null check (consent),
  consent_at        timestamptz not null default now(),
  status            public.quote_status not null default 'nouveau',
  assigned_to       uuid references public.profiles (id) on delete set null,
  internal_notes    text,
  client_id         uuid references public.profiles (id) on delete set null, -- espace client (niveau 2)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index quote_requests_status_idx on public.quote_requests (status, created_at desc);
create trigger quote_requests_touch before update on public.quote_requests
  for each row execute function public.touch_updated_at();

create table public.quote_attachments (
  id          uuid primary key default gen_random_uuid(),
  quote_id    uuid not null references public.quote_requests (id) on delete cascade,
  path        text not null unique,
  file_name   text not null,
  size_bytes  integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  mime_type   text not null,
  created_at  timestamptz not null default now()
);
create index quote_attachments_quote_idx on public.quote_attachments (quote_id);

create table public.quote_status_history (
  id          bigint generated always as identity primary key,
  quote_id    uuid not null references public.quote_requests (id) on delete cascade,
  status      public.quote_status not null,
  changed_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

alter table public.quote_requests enable row level security;
alter table public.quote_attachments enable row level security;
alter table public.quote_status_history enable row level security;

create policy "devis: lecture commerciale" on public.quote_requests
  for select to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));
create policy "devis: lecture par le client" on public.quote_requests
  for select to authenticated using (client_id = auth.uid());
create policy "devis: mise à jour commerciale" on public.quote_requests
  for update to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));
create policy "devis: suppression admin" on public.quote_requests
  for delete to authenticated
  using (public.has_role(array['super_admin','admin']::public.app_role[]));

create policy "pièces jointes: lecture commerciale" on public.quote_attachments
  for select to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));

create policy "historique: lecture commerciale" on public.quote_status_history
  for select to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));
create policy "historique: ajout commercial" on public.quote_status_history
  for insert to authenticated
  with check (public.has_role(array['super_admin','admin','commercial']::public.app_role[]) and changed_by = auth.uid());

-- ---------------------------------------------------------------------
-- Messages de contact
-- ---------------------------------------------------------------------
create type public.message_status as enum ('nouveau', 'lu', 'traite', 'archive');

create table public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null check (char_length(full_name) between 2 and 120),
  email       text not null check (char_length(email) <= 200),
  phone       text check (char_length(phone) <= 40),
  subject     text not null check (char_length(subject) between 2 and 160),
  message     text not null check (char_length(message) between 10 and 5000),
  consent     boolean not null check (consent),
  status      public.message_status not null default 'nouveau',
  created_at  timestamptz not null default now()
);
create index contact_messages_status_idx on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;
create policy "messages: lecture" on public.contact_messages
  for select to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));
create policy "messages: mise à jour" on public.contact_messages
  for update to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));
create policy "messages: suppression" on public.contact_messages
  for delete to authenticated
  using (public.has_role(array['super_admin','admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Contenus : réalisations, actualités, témoignages
-- ---------------------------------------------------------------------
create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null,
  category     text not null check (category in ('architecture','construction','design-interieur','peinture','mobilier','impression','graphisme','calligraphie','dessin-art')),
  location     text,
  year         integer check (year between 1990 and 2100),
  summary      text not null,
  description  text not null default '',
  steps        jsonb not null default '[]'::jsonb,
  result       text,
  cover_url    text,
  gallery      jsonb not null default '[]'::jsonb,
  before_url   text,
  after_url    text,
  featured     boolean not null default false,
  published    boolean not null default false,
  sort_order   integer not null default 0,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

create table public.news_posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  excerpt       text not null,
  category      text not null default 'entreprise',
  body          text not null default '',
  cover_url     text,
  published     boolean not null default false,
  published_at  timestamptz,
  created_by    uuid references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger news_posts_touch before update on public.news_posts
  for each row execute function public.touch_updated_at();

-- Témoignages AUTHENTIQUES uniquement, modérés avant publication
create table public.testimonials (
  id                 uuid primary key default gen_random_uuid(),
  author_name        text not null,
  author_role        text,
  content            text not null check (char_length(content) between 10 and 1200),
  project_id         uuid references public.projects (id) on delete set null,
  consent_confirmed  boolean not null default false,
  published          boolean not null default false check (not published or consent_confirmed),
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create trigger testimonials_touch before update on public.testimonials
  for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;
alter table public.news_posts enable row level security;
alter table public.testimonials enable row level security;

create policy "réalisations: lecture publique" on public.projects
  for select to anon, authenticated using (published);
create policy "réalisations: gestion éditoriale" on public.projects
  for all to authenticated
  using (public.has_role(array['super_admin','admin','editeur']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','editeur']::public.app_role[]));

create policy "actualités: lecture publique" on public.news_posts
  for select to anon, authenticated using (published);
create policy "actualités: gestion éditoriale" on public.news_posts
  for all to authenticated
  using (public.has_role(array['super_admin','admin','editeur']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','editeur']::public.app_role[]));

create policy "témoignages: lecture publique" on public.testimonials
  for select to anon, authenticated using (published);
create policy "témoignages: gestion éditoriale" on public.testimonials
  for all to authenticated
  using (public.has_role(array['super_admin','admin','editeur']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','editeur']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Journal d'audit des actions sensibles
-- ---------------------------------------------------------------------
create table public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  details     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

alter table public.audit_log enable row level security;
create policy "audit: écriture par le personnel" on public.audit_log
  for insert to authenticated with check (public.is_staff() and actor_id = auth.uid());
create policy "audit: lecture admin" on public.audit_log
  for select to authenticated using (public.has_role(array['super_admin','admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Limitation de débit (appelée côté serveur avec service_role)
-- ---------------------------------------------------------------------
create table public.rate_limits (
  key           text primary key,
  window_start  timestamptz not null,
  hits          integer not null
);
alter table public.rate_limits enable row level security; -- aucune politique : service_role uniquement

create or replace function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
        window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into v_hits;
  return v_hits <= p_max;
end;
$$;
revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Stockage
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('quote-attachments', 'quote-attachments', false, 10485760,
   array['application/pdf','image/jpeg','image/png','image/webp','application/zip','application/x-zip-compressed']),
  ('media', 'media', true, 8388608,
   array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml','application/pdf'])
on conflict (id) do nothing;

create policy "pièces jointes devis: lecture commerciale" on storage.objects
  for select to authenticated
  using (bucket_id = 'quote-attachments'
         and public.has_role(array['super_admin','admin','commercial']::public.app_role[]));

create policy "médias: écriture éditoriale" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media'
              and public.has_role(array['super_admin','admin','editeur']::public.app_role[]));
create policy "médias: modification éditoriale" on storage.objects
  for update to authenticated
  using (bucket_id = 'media'
         and public.has_role(array['super_admin','admin','editeur']::public.app_role[]));
create policy "médias: suppression éditoriale" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media'
         and public.has_role(array['super_admin','admin','editeur']::public.app_role[]));

-- =====================================================================
-- NIVEAU 2 / 3 — tables préparées (pas d'interface au lancement)
-- =====================================================================

-- Boutique -------------------------------------------------------------
create table public.product_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  parent_id   uuid references public.product_categories (id) on delete set null,
  sort_order  integer not null default 0
);

create table public.products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title         text not null,
  category_id   uuid references public.product_categories (id) on delete set null,
  description   text not null default '',
  price_gnf     bigint check (price_gnf >= 0),
  stock         integer not null default 0,
  stock_alert   integer not null default 0,
  images        jsonb not null default '[]'::jsonb,
  attributes    jsonb not null default '{}'::jsonb,
  published     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

create type public.order_status as enum ('en_attente','confirmee','payee','expediee','livree','annulee');

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text not null unique,
  client_id       uuid references public.profiles (id) on delete set null,
  full_name       text not null,
  email           text not null,
  phone           text not null,
  delivery        jsonb not null default '{}'::jsonb,
  total_gnf       bigint not null default 0,
  status          public.order_status not null default 'en_attente',
  payment_method  text,
  payment_ref     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

create table public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  product_id  uuid references public.products (id) on delete set null,
  title       text not null,
  unit_price  bigint not null,
  quantity    integer not null check (quantity > 0)
);

-- Formations -----------------------------------------------------------
create table public.trainings (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  summary     text not null default '',
  program     jsonb not null default '[]'::jsonb,
  duration    text,
  price_gnf   bigint,
  admission   text,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trainings_touch before update on public.trainings
  for each row execute function public.touch_updated_at();

create table public.training_sessions (
  id           uuid primary key default gen_random_uuid(),
  training_id  uuid not null references public.trainings (id) on delete cascade,
  starts_on    date not null,
  ends_on      date,
  seats        integer,
  location     text,
  status       text not null default 'planifiee'
);

create type public.enrollment_status as enum ('preinscrit','inscrit','en_cours','termine','annule');

create table public.enrollments (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid references public.training_sessions (id) on delete set null,
  training_id   uuid references public.trainings (id) on delete set null,
  client_id     uuid references public.profiles (id) on delete set null,
  full_name     text not null,
  email         text not null,
  phone         text not null,
  status        public.enrollment_status not null default 'preinscrit',
  attendance    jsonb not null default '[]'::jsonb,
  certificate_url text,
  created_at    timestamptz not null default now()
);

-- Suivi de projet (étude → conception → validation → réalisation → livraison)
create type public.project_stage as enum ('etude','conception','validation','realisation','livraison');

create table public.client_projects (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.profiles (id) on delete cascade,
  quote_id    uuid references public.quote_requests (id) on delete set null,
  title       text not null,
  stage       public.project_stage not null default 'etude',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger client_projects_touch before update on public.client_projects
  for each row execute function public.touch_updated_at();

create table public.client_project_updates (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.client_projects (id) on delete cascade,
  stage       public.project_stage not null,
  message     text not null,
  author_id   uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  body        text,
  link        text,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);

-- RLS niveau 2 ---------------------------------------------------------
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.trainings enable row level security;
alter table public.training_sessions enable row level security;
alter table public.enrollments enable row level security;
alter table public.client_projects enable row level security;
alter table public.client_project_updates enable row level security;
alter table public.notifications enable row level security;

create policy "catégories: lecture publique" on public.product_categories for select to anon, authenticated using (true);
create policy "catégories: gestion boutique" on public.product_categories for all to authenticated
  using (public.has_role(array['super_admin','admin','boutique']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','boutique']::public.app_role[]));

create policy "produits: lecture publique" on public.products for select to anon, authenticated using (published);
create policy "produits: gestion boutique" on public.products for all to authenticated
  using (public.has_role(array['super_admin','admin','boutique']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','boutique']::public.app_role[]));

create policy "commandes: lecture client" on public.orders for select to authenticated using (client_id = auth.uid());
create policy "commandes: gestion" on public.orders for all to authenticated
  using (public.has_role(array['super_admin','admin','boutique','commercial']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','boutique','commercial']::public.app_role[]));

create policy "lignes: lecture client" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.client_id = auth.uid()));
create policy "lignes: gestion" on public.order_items for all to authenticated
  using (public.has_role(array['super_admin','admin','boutique','commercial']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','boutique','commercial']::public.app_role[]));

create policy "formations: lecture publique" on public.trainings for select to anon, authenticated using (published);
create policy "formations: gestion" on public.trainings for all to authenticated
  using (public.has_role(array['super_admin','admin','formations']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','formations']::public.app_role[]));

create policy "sessions: lecture publique" on public.training_sessions for select to anon, authenticated using (true);
create policy "sessions: gestion" on public.training_sessions for all to authenticated
  using (public.has_role(array['super_admin','admin','formations']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','formations']::public.app_role[]));

create policy "inscriptions: lecture apprenant" on public.enrollments for select to authenticated using (client_id = auth.uid());
create policy "inscriptions: gestion" on public.enrollments for all to authenticated
  using (public.has_role(array['super_admin','admin','formations']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','formations']::public.app_role[]));

create policy "projets client: lecture client" on public.client_projects for select to authenticated using (client_id = auth.uid());
create policy "projets client: gestion" on public.client_projects for all to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));

create policy "suivi: lecture client" on public.client_project_updates for select to authenticated
  using (exists (select 1 from public.client_projects p where p.id = project_id and p.client_id = auth.uid()));
create policy "suivi: gestion" on public.client_project_updates for all to authenticated
  using (public.has_role(array['super_admin','admin','commercial']::public.app_role[]))
  with check (public.has_role(array['super_admin','admin','commercial']::public.app_role[]));

create policy "notifications: lecture" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications: marquer lue" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
