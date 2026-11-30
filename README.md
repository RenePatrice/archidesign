# ARCHI-DESIGN GUINÉE — plateforme web

Site institutionnel, demande de devis et back-office d’ARCHI-DESIGN GUINÉE SARL
(architecture, BTP, design, arts graphiques, formation, commerce général).

**Niveau 1 (lancement) livré :** identité, site institutionnel, 5 pôles et 20 pages de prestations,
réalisations (portfolio filtrable + études de cas), actualités, contact, demande de devis en 4 étapes avec
pièces jointes et numéro de suivi `AD-AAAA-XXXXXX`, page de suivi, back-office (tableau de bord, devis,
messages, réalisations, actualités, témoignages, utilisateurs & rôles, journal d’audit).

**Niveaux 2/3 préparés :** les tables boutique, commandes, formations, inscriptions, suivi de projet client
et notifications existent déjà dans le schéma (avec RLS) ; aucune interface n’est encore construite.

## Stack

Next.js 16 (App Router, Cache Components, `proxy.ts`) · React 19 · TypeScript · Tailwind CSS v4 ·
Supabase (Postgres, Auth, Storage, RLS) · Zod + React Hook Form · motion · lucide-react.

## Démarrage local

```bash
pnpm install
cp .env.example .env.local   # puis compléter
pnpm dev                     # http://localhost:3000
```

### Mode local (sans Supabase)

Tant que les clés Supabase sont vides, `pnpm dev` fonctionne en **mode local** : tout le parcours est
utilisable sur votre machine.

- Demandes de devis, messages, contenus et journal d’audit enregistrés dans `.local-data/db.json` ;
  pièces jointes et images dans `.local-data/` (dossier ignoré par git — supprimez-le pour repartir de zéro).
- Back-office sur http://localhost:3000/admin avec un compte local :
  `admin@archidesign.local` / `archidesign` (modifiable via `LOCAL_ADMIN_*` dans `.env.local` ;
  `LOCAL_ADMIN_ROLE=commercial`, `editeur`… pour tester les droits de chaque rôle).
- Les e-mails qui seraient envoyés s’affichent dans le terminal (`[email:dev]`).
- La limite anti-abus s’applique aussi en local (5 devis / heure) : redémarrez `pnpm dev` pour la réinitialiser.

Le mode local n’est **jamais** actif en production (`pnpm build` / `pnpm start`, Vercel) : sans Supabase,
les formulaires y affichent « service indisponible » et le back-office reste fermé. Dès que les clés
Supabase sont renseignées, l’application les utilise automatiquement.

## Mise en place Supabase

1. Créer un projet sur supabase.com (région la plus proche de vos utilisateurs).
2. Appliquer la migration `supabase/migrations/20261130000000_init.sql`
   - via la CLI : `supabase link --project-ref <ref>` puis `supabase db push`, ou
   - en collant le fichier dans **SQL Editor**.
   Elle crée tables, rôles, politiques RLS, fonctions, et les buckets `quote-attachments` (privé) et `media` (public).
3. Renseigner `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY`.
4. **Authentication → Providers** : garder Email, désactiver les inscriptions publiques
   (*Allow new users to sign up* = off). Les comptes du personnel sont créés par invitation.
5. Créer le premier super administrateur : **Authentication → Users → Add user**, puis dans SQL Editor :
   ```sql
   update public.profiles set role = 'super_admin', full_name = 'Prénom Nom'
   where email = 'adresse@exemple.com';
   ```
   Les rôles des autres comptes se gèrent ensuite dans `/admin/utilisateurs`.

### Rôles

| Rôle | Accès |
| --- | --- |
| `super_admin` | tout, dont comptes et rôles |
| `admin` | devis, messages, contenus, journal d’audit |
| `commercial` | devis et messages |
| `editeur` | réalisations, actualités, témoignages, médias |
| `formations`, `boutique` | modules du niveau 2 (préparés) |
| `client` | défaut à l’inscription — aucun accès au back-office |

Les permissions de l’interface (`src/lib/auth/permissions.ts`) reflètent les politiques RLS de la base,
qui font autorité.

## Sécurité

- Les soumissions publiques passent par des Server Actions : validation Zod, champ piège (honeypot),
  limitation de débit en base (`hit_rate_limit`), puis écriture avec la clé `service_role` (côté serveur
  uniquement). Aucune insertion anonyme n’est ouverte en RLS.
- Pièces jointes : le serveur valide type et taille, puis émet des URL d’envoi signées à usage unique ;
  le navigateur envoie directement dans le bucket privé (taille et types aussi limités par le bucket).
  Le personnel les télécharge via des URL signées de 5 minutes.
- Actions administratives sensibles journalisées dans `audit_log`.
- En-têtes de sécurité dans `next.config.ts` ; `/admin` en `noindex`.

## Contenu à confirmer avant la mise en ligne

Tout est centralisé dans `src/content/site.ts` (valeurs `null` = élément masqué) :
adresse exacte, téléphone, WhatsApp, e-mail, horaires, coordonnées GPS (carte), réseaux sociaux,
chiffres clés **vérifiés**, historique, équipe. À compléter aussi : mentions légales (RCCM, NIF, hébergeur,
directeur de publication) et durées / tarifs / conditions des formations (`src/content/trainings.ts`).

Les réalisations affichées par défaut sont des **exemples** (badge « Exemple », `noindex`) : elles
disparaissent dès qu’une réalisation réelle est publiée dans le back-office. Les témoignages ne
s’affichent que s’ils sont authentiques, avec l’accord écrit de leur auteur.

## Déploiement (Vercel)

1. Importer le dépôt GitHub dans Vercel (framework détecté automatiquement).
2. Ajouter les variables d’environnement de `.env.example` (Production + Preview).
3. Déployer, puis renseigner `NEXT_PUBLIC_SITE_URL` avec le domaine final et redéployer.
4. Dans Supabase **Authentication → URL Configuration**, ajouter le domaine dans *Site URL*.
5. Sauvegardes : activer les sauvegardes quotidiennes Supabase (plan payant) et tester une restauration.

## Commandes

`pnpm dev` · `pnpm build` · `pnpm start` · `pnpm lint`
