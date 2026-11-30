import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/actions/admin";
import { can, roleLabels } from "@/lib/auth/permissions";
import type { StaffSession } from "@/lib/auth/session";
import { isLocalMode } from "@/lib/mode";
import { navItems, quickActions, type NavItem } from "./nav";
import { ShellFrame, type Notice } from "./sidebar";

function initials(name: string) {
  return name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function AdminShell({ session, badges, notices, children }: { session: StaffSession; badges: Record<string, number>; notices: Notice[]; children: ReactNode }) {
  const items: NavItem[] = navItems
    .filter((i) => can(session.role, i.permission))
    .map((i) => ({ href: i.href, label: i.label, icon: i.icon, section: i.section, badge: badges[i.href] ?? 0 }));
  const actions = quickActions.filter((a) => can(session.role, a.permission)).map(({ href, label }) => ({ href, label }));
  const name = session.fullName ?? session.email;

  const signOutForm = (
    <form action={signOut}>
      <button type="submit" className="dropdown-item d-flex align-items-center gap-2 text-danger">
        <LogOut size={15} aria-hidden /> Déconnexion
      </button>
    </form>
  );

  return (
    <ShellFrame
      items={items}
      actions={actions}
      notices={notices}
      user={{ name, initials: initials(name), role: roleLabels[session.role], email: session.email }}
      localMode={isLocalMode}
      signOut={signOutForm}
    >
      {children}
    </ShellFrame>
  );
}
