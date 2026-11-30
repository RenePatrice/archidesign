@AGENTS.md

# ARCHI-DESIGN GUINÉE — project guide

Source spec: `Cahier des charges fonctionnel et technique` (12 pages, French). Site content is in **French**.
Remote: https://github.com/RenePatrice/archidesign.git (branch `main`).

## Scope agreed with the owner (round 1)
- **Build fully — Niveau 1 (Lancement):** identity/design system, institutional site, 5 pôles + service sub-pages,
  réalisations (portfolio + case studies), actualités, contact, smart quote request (devis) with tracking number,
  back-office (dashboard, devis, messages, content: réalisations / actualités / témoignages), roles & permissions.
- **Prepare, don't build UI yet — Niveau 2/3:** shop, orders, client space, training enrolment, project tracking,
  AI assistants, colour configurator, simulator, 3D. DB schema already contains their tables so they can be added
  without a redesign.
- **No invented facts.** Real company data (address, phones, WhatsApp, e-mail, hours, socials, key figures,
  testimonials, team, photos) is unknown → every placeholder is centralised in `src/content/site.ts` and marked
  `À CONFIRMER`. Never fabricate testimonials or statistics.

## Stack
Next.js 16 (App Router, `cacheComponents: true`, `proxy.ts` instead of middleware), React 19, TypeScript,
Tailwind CSS v4 (tokens in `src/app/globals.css` `@theme`), `motion` (Framer Motion) for restrained animation,
Supabase (Postgres + Auth + Storage) via `@supabase/ssr`, Zod + React Hook Form, lucide-react.
No ORM: typed supabase-js + **Row Level Security** enforces roles in the database.
No shadcn CLI: small custom primitives in `src/components/ui` (avoid generic prefab look, per spec §6).

## Next 16 rules (read node_modules/next/dist/docs before using an unfamiliar API)
- Runtime APIs (`cookies`, `headers`, `searchParams`, un-generated `params`) must sit inside `<Suspense>`.
- Dynamic routes use `generateStaticParams` (must return ≥1 item). `dynamicParams` is unavailable.
- Public data reads: `'use cache'` + `cacheLife` + `cacheTag`; admin mutations call `updateTag`.
- Public reads use a cookie-less anon client (`src/lib/supabase/public.ts`); admin uses the SSR client.

## Design direction — "Contemporary African Architectural Editorial"
Palette: ivoire #F5F1E8, sable #D8C7AE, charbon #242522, terracotta #A85F42, olive #777B59, blanc.
Fonts: DM Serif Display (titles), Manrope (text). 12-col editorial grid, asymmetric layouts, generous space,
alternating light/dark sections. Imagery = original SVG line drawings (plans, axonometrics, façades) until real
photos are uploaded. Respect `prefers-reduced-motion`.

## Roles (DB enum `app_role`)
super_admin, admin, commercial, formations, boutique, editeur, client — least privilege; see
`supabase/migrations` and `src/lib/auth/permissions.ts`.

## Progress (handoff — 2026-11-30, round 1 complete)
Niveau 1 is built; `pnpm lint`, `tsc` and `pnpm build` are clean (79 routes, public pages prerendered).
- Content: `src/content/{site,poles,projects,news,trainings,shop,about}.ts`. Public reads in
  `src/lib/data/public.ts` (`'use cache'` + tags `projects|news|testimonials`) fall back to static content
  while the DB has no published rows. Demo projects: `demo: true`, "Exemple" badge, noindex, not in sitemap.
- Public site: `src/app/(site)/…` (route group with header/footer). Dynamic pages read `params` inside
  `<Suspense>` (Partial Prefetching pattern). Utility classes `blueprint` / `blueprint-dark` (not `bg-*`, so
  tailwind-merge keeps them).
- Forms: `src/lib/actions/public.ts` (devis, contact, suivi) — Zod schemas in `src/lib/validation.ts`, honeypot,
  DB rate limit, service-role writes. Attachments: server issues signed upload URLs, browser uploads straight to
  the private `quote-attachments` bucket (avoids the 4.5 MB serverless body limit).
- DB: `supabase/migrations/20261130000000_init.sql` (roles, RLS, buckets, audit, rate limit, Niveau 2 tables).
- Admin: `src/app/admin/(auth)/login`, `src/app/admin/(panel)/…` guarded in the panel layout + per page
  `requirePermission()`; actions in `src/lib/actions/admin.ts` (audit + `updateTag` + `refresh`). Admin forms
  submit via `submitNoReset` (React 19 resets uncontrolled forms after `<form action>`).

- **Local mode (round 2):** without Supabase keys and outside production, `src/lib/mode.ts#isLocalMode` switches
  storage to `src/lib/repo/local.ts` (JSON in `.local-data/`, gitignored) and auth to a signed cookie
  (`src/lib/local/auth.ts`, default `admin@archidesign.local` / `archidesign`). All DB access goes through
  `src/lib/repo` (`repo.*`, same interface for Supabase and local) — never query Supabase directly from pages.
  Local file routes: `src/app/api/local/*` (signed upload/download, admin media), 404 outside local mode.
  Admin pages export `instant = false` (session-bound; skeleton in `(panel)/loading.tsx`). Cookie expiry is
  checked in `proxy.ts` because rendering must not read the clock.
- E2E check used in round 2: headless Chrome via CDP (devis + attachment, suivi, contact, login, admin devis
  update, messages, audit, publish réalisation with uploaded cover, delete) — all passing.

Next (needs owner input): real company data in `site.ts`, legal mentions, real photos/projects,
apply the migration to a Supabase project + create the super admin, deploy to Vercel. Then Niveau 2
(boutique, commandes, espace client, formations/inscriptions, suivi de projet) on the existing tables.

## Commands
`pnpm dev` · `pnpm build` · `pnpm lint`. Env vars: see `.env.example` (never commit `.env*`).
