import type { Permission } from "@/lib/auth/permissions";

/** Back-office navigation (icons are resolved on the client by name). */
export type NavIcon =
  | "dashboard"
  | "devis"
  | "messages"
  | "produits"
  | "commandes"
  | "formations"
  | "sessions"
  | "inscriptions"
  | "realisations"
  | "actualites"
  | "temoignages"
  | "utilisateurs"
  | "journal"
  | "parametres";

export type NavItem = { href: string; label: string; icon: NavIcon; section: string; badge?: number };

export const navItems: (Omit<NavItem, "badge"> & { permission: Permission })[] = [
  { href: "/admin", label: "Tableau de bord", icon: "dashboard", permission: "dashboard.view", section: "Pilotage" },
  { href: "/admin/devis", label: "Demandes de devis", icon: "devis", permission: "quotes.view", section: "Pilotage" },
  { href: "/admin/messages", label: "Messages", icon: "messages", permission: "messages.view", section: "Pilotage" },
  { href: "/admin/commandes", label: "Commandes", icon: "commandes", permission: "shop.manage", section: "Boutique" },
  { href: "/admin/produits", label: "Produits", icon: "produits", permission: "shop.manage", section: "Boutique" },
  { href: "/admin/inscriptions", label: "Inscriptions", icon: "inscriptions", permission: "trainings.manage", section: "Formations" },
  { href: "/admin/formations", label: "Formations", icon: "formations", permission: "trainings.manage", section: "Formations" },
  { href: "/admin/sessions", label: "Sessions", icon: "sessions", permission: "trainings.manage", section: "Formations" },
  { href: "/admin/realisations", label: "Réalisations", icon: "realisations", permission: "content.manage", section: "Contenus" },
  { href: "/admin/actualites", label: "Actualités", icon: "actualites", permission: "content.manage", section: "Contenus" },
  { href: "/admin/temoignages", label: "Témoignages", icon: "temoignages", permission: "content.manage", section: "Contenus" },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: "utilisateurs", permission: "users.manage", section: "Administration" },
  { href: "/admin/journal", label: "Journal d’audit", icon: "journal", permission: "audit.view", section: "Administration" },
  { href: "/admin/parametres", label: "Paramètres", icon: "parametres", permission: "audit.view", section: "Administration" },
];

/** Quick actions offered in the command palette. */
export const quickActions: { href: string; label: string; permission: Permission }[] = [
  { href: "/admin/produits/nouveau", label: "Nouveau produit", permission: "shop.manage" },
  { href: "/admin/formations/nouveau", label: "Nouvelle formation", permission: "trainings.manage" },
  { href: "/admin/sessions#nouvelle", label: "Planifier une session", permission: "trainings.manage" },
  { href: "/admin/realisations/nouveau", label: "Nouvelle réalisation", permission: "content.manage" },
  { href: "/admin/actualites/nouveau", label: "Nouvel article", permission: "content.manage" },
  { href: "/admin/utilisateurs", label: "Inviter un utilisateur", permission: "users.manage" },
  { href: "/admin/compte", label: "Changer mon mot de passe", permission: "dashboard.view" },
];
