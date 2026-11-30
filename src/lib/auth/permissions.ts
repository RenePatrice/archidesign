/**
 * Roles & permissions (cahier des charges §9 — moindre privilège).
 * This map drives the back-office UI; the database enforces the same rules
 * through Row Level Security (supabase/migrations), which is authoritative.
 */

export const appRoles = ["super_admin", "admin", "commercial", "formations", "boutique", "editeur", "client"] as const;
export type AppRole = (typeof appRoles)[number];

export const roleLabels: Record<AppRole, string> = {
  super_admin: "Super administrateur",
  admin: "Administrateur",
  commercial: "Responsable commercial",
  formations: "Responsable formations",
  boutique: "Gestionnaire boutique",
  editeur: "Éditeur de contenu",
  client: "Client",
};

export const staffRoles: readonly AppRole[] = ["super_admin", "admin", "commercial", "formations", "boutique", "editeur"];

const matrix = {
  "dashboard.view": staffRoles,
  "quotes.view": ["super_admin", "admin", "commercial"],
  "quotes.manage": ["super_admin", "admin", "commercial"],
  "quotes.delete": ["super_admin", "admin"],
  "messages.view": ["super_admin", "admin", "commercial"],
  "messages.manage": ["super_admin", "admin", "commercial"],
  "content.manage": ["super_admin", "admin", "editeur"],
  "users.manage": ["super_admin"],
  "audit.view": ["super_admin", "admin"],
  // Niveau 2 — prepared
  "shop.manage": ["super_admin", "admin", "boutique"],
  "trainings.manage": ["super_admin", "admin", "formations"],
} as const satisfies Record<string, readonly AppRole[]>;

export type Permission = keyof typeof matrix;

export function can(role: AppRole | null | undefined, permission: Permission) {
  return !!role && (matrix[permission] as readonly AppRole[]).includes(role);
}

export function isStaff(role: AppRole | null | undefined) {
  return !!role && staffRoles.includes(role);
}
