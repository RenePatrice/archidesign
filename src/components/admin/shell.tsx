import type { ReactNode } from "react";
import { KeyRound, LogOut } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/lib/actions/admin";
import { can, roleLabels, type Permission } from "@/lib/auth/permissions";
import type { StaffSession } from "@/lib/auth/session";
import { isLocalMode } from "@/lib/mode";
import { MobileNav, Sidebar, type NavItem } from "./sidebar";

const items: (Omit<NavItem, "badge"> & { permission: Permission })[] = [
  { href: "/admin", label: "Tableau de bord", icon: "dashboard", permission: "dashboard.view", section: "Pilotage" },
  { href: "/admin/devis", label: "Demandes de devis", icon: "devis", permission: "quotes.view", section: "Pilotage" },
  { href: "/admin/messages", label: "Messages", icon: "messages", permission: "messages.view", section: "Pilotage" },
  { href: "/admin/realisations", label: "Réalisations", icon: "realisations", permission: "content.manage", section: "Contenus" },
  { href: "/admin/actualites", label: "Actualités", icon: "actualites", permission: "content.manage", section: "Contenus" },
  { href: "/admin/temoignages", label: "Témoignages", icon: "temoignages", permission: "content.manage", section: "Contenus" },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: "utilisateurs", permission: "users.manage", section: "Administration" },
  { href: "/admin/journal", label: "Journal d’audit", icon: "journal", permission: "audit.view", section: "Administration" },
];

function initials(name: string) {
  return name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function AdminShell({ session, badges, children }: { session: StaffSession; badges: Record<string, number>; children: ReactNode }) {
  const nav: NavItem[] = items
    .filter((i) => can(session.role, i.permission))
    .map((i) => ({ href: i.href, label: i.label, icon: i.icon, section: i.section, badge: badges[i.href] ?? 0 }));
  const name = session.fullName ?? session.email;

  const footer = (
    <div className="border-top border-white border-opacity-10 mt-3 pt-3 px-2">
      <div className="d-flex align-items-center gap-2">
        <span className="rounded-circle d-grid text-dark fw-bold small" style={{ width: 34, height: 34, placeItems: "center", background: "#E3A23B" }}>
          {initials(name)}
        </span>
        <div className="small lh-sm overflow-hidden">
          <div className="text-white text-truncate fw-semibold">{name}</div>
          <div className="opacity-75">{roleLabels[session.role]}</div>
        </div>
      </div>
      {isLocalMode ? (
        <div className="small mt-3 px-2 py-1 rounded" style={{ background: "rgba(227,162,59,.14)", color: "rgba(255,255,255,.8)" }}>
          Mode local — base embarquée
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="ad-shell d-flex">
      <Sidebar items={nav} footer={footer} />
      <div className="flex-grow-1 min-w-0" style={{ minWidth: 0 }}>
        <header className="ad-topbar">
          <div className="d-flex align-items-center justify-content-between gap-3 px-3 px-lg-4 py-2">
            <div className="d-flex align-items-center gap-2">
              <MobileNav items={nav} />
              <span className="small text-body-secondary d-none d-sm-inline">ARCHI-DESIGN GUINÉE</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Link href="/admin/compte" className="btn btn-sm btn-link text-body-secondary text-decoration-none d-inline-flex align-items-center gap-1">
                <KeyRound size={16} aria-hidden /> <span className="d-none d-md-inline">Mon compte</span>
              </Link>
              <form action={signOut}>
                <button type="submit" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
                  <LogOut size={16} aria-hidden /> <span className="d-none d-md-inline">Déconnexion</span>
                </button>
              </form>
            </div>
          </div>
        </header>
        <main id="contenu" className="ad-main px-3 px-lg-4 py-4 py-lg-5 mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
