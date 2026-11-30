import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, FileText, Images, Inbox, LayoutDashboard, LogOut, Newspaper, Quote, ScrollText, Users } from "lucide-react";
import { signOut } from "@/lib/actions/admin";
import { can, roleLabels, type Permission } from "@/lib/auth/permissions";
import type { StaffSession } from "@/lib/auth/session";
import { LogoMark } from "@/components/layout/logo";
import { isLocalMode } from "@/lib/mode";
import { AdminNavLink } from "./nav-link";

const items: { href: string; label: string; icon: ReactNode; permission: Permission }[] = [
  { href: "/admin", label: "Tableau de bord", icon: <LayoutDashboard className="size-4" />, permission: "dashboard.view" },
  { href: "/admin/devis", label: "Demandes de devis", icon: <FileText className="size-4" />, permission: "quotes.view" },
  { href: "/admin/messages", label: "Messages", icon: <Inbox className="size-4" />, permission: "messages.view" },
  { href: "/admin/realisations", label: "Réalisations", icon: <Images className="size-4" />, permission: "content.manage" },
  { href: "/admin/actualites", label: "Actualités", icon: <Newspaper className="size-4" />, permission: "content.manage" },
  { href: "/admin/temoignages", label: "Témoignages", icon: <Quote className="size-4" />, permission: "content.manage" },
  { href: "/admin/utilisateurs", label: "Utilisateurs & rôles", icon: <Users className="size-4" />, permission: "users.manage" },
  { href: "/admin/journal", label: "Journal d’audit", icon: <ScrollText className="size-4" />, permission: "audit.view" },
];

export function AdminShell({ session, badges = {}, children }: { session: StaffSession; badges?: Record<string, number>; children: ReactNode }) {
  const visible = items.filter((i) => can(session.role, i.permission));
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
      <aside className="bg-charbon text-ivoire lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-ivoire/10 px-5 py-5">
          <Link href="/admin" className="flex items-center gap-3">
            <LogoMark className="size-8 text-ivoire" />
            <span className="font-display text-lg">Back-office</span>
          </Link>
          <Link href="/" target="_blank" className="text-ivoire/60 hover:text-ivoire" aria-label="Voir le site (nouvel onglet)">
            <ExternalLink className="size-4" />
          </Link>
        </div>
        <nav aria-label="Administration" className="overflow-x-auto lg:flex-1 lg:overflow-y-auto">
          <ul className="flex gap-1 p-3 lg:flex-col">
            {visible.map((i) => (
              <li key={i.href} className="shrink-0">
                <AdminNavLink href={i.href} exact={i.href === "/admin"}>
                  {i.icon}
                  <span className="flex-1">{i.label}</span>
                  {badges[i.href] ? (
                    <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 py-0.5 text-[0.65rem] font-bold leading-none text-ivoire">
                      {badges[i.href]}
                      <span className="sr-only"> en attente</span>
                    </span>
                  ) : null}
                </AdminNavLink>
              </li>
            ))}
          </ul>
        </nav>
        {isLocalMode ? (
          <p className="mx-3 mb-3 hidden rounded-sm border border-olive/60 bg-olive/20 px-3 py-2 text-[0.7rem] leading-snug text-ivoire/80 lg:block">
            <span className="font-bold text-ivoire">Mode local</span> — données dans <code>.local-data/</code>
          </p>
        ) : null}
        <div className="hidden border-t border-ivoire/10 p-5 text-sm lg:block">
          <p className="truncate font-semibold">{session.fullName ?? session.email}</p>
          <p className="mt-0.5 text-xs text-ivoire/60">{roleLabels[session.role]}</p>
          <form action={signOut} className="mt-4">
            <button type="submit" className="inline-flex items-center gap-2 text-xs font-semibold text-ivoire/70 hover:text-ivoire">
              <LogOut className="size-4" /> Se déconnecter
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-between border-b border-charbon/10 bg-blanc px-5 py-3 text-sm lg:hidden">
          <span>
            {session.fullName ?? session.email} · <span className="text-encre">{roleLabels[session.role]}</span>
          </span>
          <form action={signOut}>
            <button type="submit" className="inline-flex items-center gap-1 font-semibold" aria-label="Se déconnecter">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
        <main id="contenu" className="px-5 py-8 md:px-10 md:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
