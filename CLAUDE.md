@AGENTS.md

# ARCHI-DESIGN GUINÉE — project guide

Source spec: `Cahier des charges fonctionnel et technique` (12 pages, French). Site content is in **French**.
Remote: https://github.com/RenePatrice/archidesign.git (branch `main`).

## Scope agreed with the owner
- **Niveau 1 (built):** identity, institutional site, 5 pôles + service sub-pages, réalisations, actualités, contact,
  smart devis with tracking number, back-office (dashboard, devis, messages, contents, users & roles, audit).
- **Niveau 2/3 (prepared, no UI):** shop, orders, client space, trainings/enrolment, project tracking, AI, configurator,
  3D — their tables already exist in `src/lib/db/migrations.ts`.
- **No invented facts.** Unknown company data lives in `src/content/site.ts` (`null` = hidden). Never fabricate
  testimonials, statistics, or present illustrations as completed projects.

## Round 3 decisions (owner, 2026-11-30) — override earlier choices
- **No Supabase / no third-party CMS or auth.** Own backend on PostgreSQL: `src/lib/db` (node-postgres with
  `DATABASE_URL`; embedded **PGlite** in dev, `.local-data/pg`), own migrations (auto-applied on first use),
  own auth (`src/lib/auth/{password,session}.ts`: scrypt, SHA-256-hashed session tokens, expiry vs DB `now()`),
  files stored in PostgreSQL (`files` table) via `src/app/api/{uploads,attachments,media}`.
- **Back-office = React-Bootstrap + Bootstrap 5 (Sass theme `src/app/admin/admin.scss`) + Highcharts + DataTables**,
  in its own root layout (`src/app/admin/layout.tsx`) so Bootstrap never reaches the public site.
  Highcharts needs a commercial licence before launch (owner informed).
- **Public site redesigned from zero: « Habiter »** — warm, livable, photographic. Palette: paper #FAF7F2, linen
  #F1EBE1, sand #E7DCCB, clay #C8A27C, forest #1F4A3A (deep #143127), sun #E3A23B (CTAs), ink #1B2420, ocean #2D5F75.
  Fonts: **Fraunces** (display; Cormorant Garamond was rejected — it misplaces French circumflexes in Chrome) +
  Inter. Rounded cards, frosted glass, pill buttons. Tailwind v4 tokens in `src/app/globals.css`.
- **Imagery = AI-generated photoreal illustrations** (Higgsfield, GPT Image 2.6 high 2K, ~2 credits each), listed
  with prompts in `src/content/imagery.ts`; `available: false` renders a designed placeholder. Every photo shows an
  « Illustration » tag; the portfolio keeps real or « Exemple » visuals. The owner's Higgsfield balance was 0 credits
  → images not generated yet (~32–35 credits needed for the 16 images).

## Architecture notes
- Two root layouts: `src/app/(site)/layout.tsx` (public) and `src/app/admin/layout.tsx` (Bootstrap);
  `src/app/global-not-found.tsx` (experimental `globalNotFound`) for unmatched URLs.
- All data access goes through `src/lib/repo` (`sqlRepo`, parameterised SQL). Public reads in `src/lib/data/public.ts`
  (`'use cache'` + tags) fall back to static content while nothing is published.
- Authorisation: `src/lib/auth/permissions.ts` checked on the server in every admin page (`requirePermission`),
  server action (`guard`) and file route. `getStaffSession` calls `await connection()` (the DB driver reads the clock).
- Admin pages export `instant = false`; DataTables/Highcharts load client-side via `next/dynamic` (`ssr: false`);
  DataTables cells are React slots (escaped). Admin forms use `submitNoReset` (React 19 form reset).
- Header is sticky; on `/` it is transparent over the full-screen hero (`-mt-20`).
- `next.config.ts`: `serverExternalPackages` for pg/PGlite, `sassOptions.loadPaths` → bootstrap/scss (pnpm symlinks).

## Next 16 rules (read node_modules/next/dist/docs before using an unfamiliar API)
- Runtime APIs (`cookies`, `headers`, `searchParams`, un-generated `params`) must sit inside `<Suspense>`.
- Dynamic public routes use `generateStaticParams` (≥1 item). Public data: `'use cache'` + `cacheLife` + `cacheTag`;
  mutations call `updateTag` / `refresh`.

## Tooling gotchas (Windows)
- The Bash tool unescapes `\n` / `\uXXXX` inside heredocs and even Edit/Write turn `\u` escapes into characters:
  write regex escapes via char codes (see `COMBINING_MARKS` in `src/lib/utils.ts`) and verify with Grep.
- Git Bash rewrites `/paths` passed to node scripts: use `MSYS_NO_PATHCONV=1`.
- The dev server sometimes misses CSS/server changes: restart it (and `rm -rf .next/dev`) if output looks stale.

## Progress (2026-11-30, round 3)
Done and committed: own backend + Bootstrap back-office; « Habiter » public redesign. `tsc`, `pnpm lint`,
`pnpm build` clean; CDP e2e (devis + attachment, suivi, contact, login, devis update, messages, audit, publish
réalisation with uploaded cover, delete) — 17/17 passing.
Untested: `scripts/create-admin.mjs` against a real PostgreSQL (none available locally).

Next: generate the 16 images once credits are added (prompts in `imagery.ts`, save to `public/images/<key>.jpg`,
set `available: true`); real company data and photos; deploy (PostgreSQL + `APP_SECRET`); Niveau 2.

## Commands
`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm admin:create`. Env vars: `.env.example` (never commit `.env*`).
