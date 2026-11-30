@AGENTS.md

# ARCHI-DESIGN GUINÉE — project guide

Source spec: `Cahier des charges fonctionnel et technique` (12 pages, French). Site content is in **French**.
Remote: https://github.com/RenePatrice/archidesign.git (branch `main`).

## Scope agreed with the owner
- **Niveau 1 (built):** identity, institutional site, 5 pôles + service sub-pages, réalisations, actualités, contact,
  smart devis with tracking number, back-office (dashboard, devis, messages, contents, users & roles, audit).
- **Niveau 2 (built in round 4):** shop (catalogue, cart, checkout, orders) and trainings (catalogue, course pages,
  sessions, pre-registration), with back-office modules.
- **Niveau 3 (prepared, no UI):** client space, project tracking, AI, configurator, 3D — tables in `migrations.ts`.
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

## Round 4 decisions (owner, 2026-11-30)
- **Free images for now:** 28 CC0 photos (Openverse — StockSnap/rawpixel only, `license_type=commercial`) in
  `public/images/`, credits in `imagery.ts` and on /mentions-legales. Higgsfield AI images later (still 0 credits).
- **Shop:** demo catalogue `src/content/products.ts` (fictitious, banner, noindex) until a product is published;
  demo orders only when `demoOrdersAllowed` (embedded DB or `SHOP_DEMO_ORDERS=1`). Server re-prices every order;
  stock reserved on order, restored on cancel (`updateOrderStatus`). Cart = localStorage (`cart-store.ts`).
- **Trainings:** Udemy-style pages; unknown duration/price/level/format show « Communiqué à la préinscription ».
  Sessions shown only when real (DB). No ratings, learner counts or reviews (would be invented).
- **Back-office redesign:** neutral inset SaaS look, light/dark/system theme (`data-bs-theme`, pre-paint script in
  `src/app/admin/layout.tsx`), Ctrl+K palette, sparkline KPIs, nav in `src/components/admin/nav.ts`.
  Shared action helpers in `src/lib/actions/admin-helpers.ts`; shop/training actions in `admin-commerce.ts`.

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
  New migrations only apply when the server (re)starts.
- A hard kill of the dev server can corrupt the embedded PGlite (« PGlite failed to initialize properly »):
  rename `.local-data/` aside (ignored by git) and restart.

## Progress (2026-12-01, round 4)
Done and committed: round 3 + free CC0 imagery, shop (catalogue, product page, cart drawer/page, checkout,
confirmation), Udemy-style trainings, back-office redesign with Boutique / Formations / Paramètres, renewed
About / Contact / Portfolio. `tsc`, `pnpm lint`, `pnpm build` clean; CDP e2e 32/32 (adds cart, order, pre-registration,
order status, enrolment list, product create/publish/delete, training from catalogue + session).
Untested: `scripts/create-admin.mjs` and the app against a real PostgreSQL (none available locally).

Next: real company data and photos; real products/prices and training details from the owner; Highcharts licence;
online payment (Mobile Money) if wanted; deploy (PostgreSQL + `APP_SECRET`); Niveau 3 (client space).

## Commands
`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm admin:create`. Env vars: `.env.example` (never commit `.env*`).
