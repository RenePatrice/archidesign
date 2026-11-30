import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getStaffSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/shell";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";

/** Back-office pages are session-bound and always fresh: navigations may block (skeleton in loading.tsx). */
export const instant = false;

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-ivoire" aria-busy="true" />}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}

async function Guarded({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  // waiting items shown as badges in the sidebar
  const [quotes, messages] = await Promise.all([
    can(session.role, "quotes.view") ? repo.countQuotes("nouveau").catch(() => 0) : 0,
    can(session.role, "messages.view") ? repo.countMessages("nouveau").catch(() => 0) : 0,
  ]);
  return (
    <AdminShell session={session} badges={{ "/admin/devis": quotes, "/admin/messages": messages }}>
      {children}
    </AdminShell>
  );
}
