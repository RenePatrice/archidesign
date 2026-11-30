# ARCHI-DESIGN GUINÉE — plateforme web

Site institutionnel, demande de devis et back-office d’ARCHI-DESIGN GUINÉE SARL
(architecture, BTP, design, arts graphiques, formation, commerce général).

- **Site public** : direction « Habiter » — chaleureux, photographique, palette forêt / sable / ocre.
  5 pôles et 20 prestations, réalisations (portfolio + études de cas), actualités, contact,
  demande de devis en 4 étapes avec pièces jointes et numéro de suivi `AD-AAAA-XXXXXX`, page de suivi.
- **Boutique** : catalogue (recherche, catégories, tri), fiche produit, panier, commande en 3 étapes
  (retrait ou livraison, paiement à la réception) avec numéro `CMD-AAAA-XXXXXX`. Prix toujours recalculés
  côté serveur ; le stock est réservé à la commande et rendu en cas d’annulation.
- **Formations** : catalogue et pages parcours (compétences visées, programme, prérequis, sessions,
  préinscription en ligne).
- **Back-office** `/admin` : React-Bootstrap, Highcharts, DataTables — thème clair / sombre, recherche
  rapide (Ctrl K), tableau de bord, devis, messages, **commandes, produits, inscriptions, formations,
  sessions**, réalisations, actualités, témoignages, utilisateurs & rôles, journal d’audit, paramètres.
- **Backend maison** : PostgreSQL, authentification, sessions, rôles, fichiers — aucun service tiers.
- **Niveau 3 préparé** : suivi de projet client et notifications (tables présentes, sans interface).

## Stack

Next.js 16 (App Router, Cache Components, `proxy.ts`) · React 19 · TypeScript ·
Tailwind CSS v4 (site public) · Bootstrap 5 + React-Bootstrap + Sass (back-office) ·
Highcharts · DataTables · PostgreSQL (`pg`) / PGlite en local · Zod + React Hook Form.

> **Licence Highcharts** : gratuite pour un usage non commercial uniquement. Une licence
> commerciale doit être achetée avant la mise en ligne (highcharts.com/license).

## Démarrage local (rien à installer)

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Sans `DATABASE_URL`, l’application utilise une **base PostgreSQL embarquée (PGlite)** dans
`.local-data/pg` (ignoré par git). Les migrations s’appliquent seules. À la première connexion,
le compte local est créé : **admin@archidesign.local / archidesign** (développement uniquement).
Supprimez `.local-data/` pour repartir de zéro (à faire aussi si la base embarquée ne démarre plus
après un arrêt brutal du serveur). Les e-mails sont affichés dans le terminal.

## Production

1. **PostgreSQL ≥ 13** (serveur, Neon, Railway, Render, Scaleway…). Renseignez `DATABASE_URL`.
2. **`APP_SECRET`** : longue chaîne aléatoire (signature des liens d’envoi de fichiers).
3. Démarrez l’application une fois : les migrations créent le schéma automatiquement.
4. Créez le premier super administrateur :
   ```bash
   DATABASE_URL=postgres://… pnpm admin:create admin@domaine.com "Prénom Nom"
   ```
   Un mot de passe temporaire s’affiche une fois ; changez-le dans *Mon compte*. Les autres comptes
   se créent ensuite dans `/admin/utilisateurs`.
5. Optionnel : `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAILS` pour les notifications e-mail.

**Hébergement** : Vercel ou serveur Node (`pnpm build && pnpm start`). Les fichiers (pièces jointes,
images) sont stockés dans PostgreSQL ; sur Vercel, un envoi est limité à ~4,5 Mo par fichier —
un serveur Node (VPS) n’a pas cette limite.

## Rôles

| Rôle | Accès |
| --- | --- |
| `super_admin` | tout, dont comptes et rôles |
| `admin` | devis, messages, contenus, journal d’audit |
| `commercial` | devis et messages |
| `editeur` | réalisations, actualités, témoignages, médias |
| `boutique` | produits et commandes |
| `formations` | formations, sessions et inscriptions |

Les droits (`src/lib/auth/permissions.ts`) sont vérifiés côté serveur sur chaque page, action et route de fichier.

## Sécurité

- Mots de passe hachés avec scrypt ; sessions par jeton aléatoire (seul son SHA-256 est stocké),
  expiration contrôlée par l’horloge de la base, déconnexion globale à la désactivation / réinitialisation.
- Formulaires publics : validation Zod, champ piège, limitation de débit en base.
- Pièces jointes : type et taille validés, lien d’envoi signé à usage unique, téléchargement réservé
  au personnel habilité. Actions sensibles journalisées dans `audit_log`.
- Requêtes SQL paramétrées uniquement ; en-têtes de sécurité ; `/admin` en `noindex`.

## Images

Les photos du site sont des **illustrations libres de droits** (CC0, via Openverse : StockSnap et
rawpixel), jamais présentées comme des réalisations : chacune porte la mention « Illustration » et les
crédits figurent dans les mentions légales. Liste et crédits : `src/content/imagery.ts`. Pour remplacer
une image par une photo d’ARCHI-DESIGN, déposez-la sous le même nom dans `public/images/<clé>.jpg`.

## Boutique de démonstration

Tant qu’aucun produit n’est mis en vente dans `/admin/produits`, la boutique affiche un **catalogue de
démonstration** (produits, prix et stocks fictifs, bandeau visible, pages `noindex`). Ces produits ne
peuvent être commandés qu’en mode local (ou avec `SHOP_DEMO_ORDERS=1`). Dès le premier produit réel
publié, le catalogue de démonstration disparaît. Même principe pour les formations : le catalogue de base
(issu du cahier des charges) s’affiche jusqu’à la publication de formations depuis le back-office, qui
propose de les pré-remplir.

## Contenu à confirmer avant la mise en ligne

Tout est centralisé dans `src/content/site.ts` (valeurs `null` = élément masqué) : adresse, téléphone,
WhatsApp, e-mail, horaires, coordonnées GPS, réseaux sociaux, chiffres clés **vérifiés**, historique,
équipe. À compléter aussi : mentions légales (RCCM, NIF, hébergeur, directeur de publication) et
durées / tarifs / conditions des formations (`src/content/trainings.ts`).

## Commandes

`pnpm dev` · `pnpm build` · `pnpm start` · `pnpm lint` · `pnpm admin:create`
