import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getStaffSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { AdminShell } from "@/components/admin/shell";

/** Back-office pages are session-bound and always fresh: navigations may block (skeleton in loading.tsx). */
export const instant = false;

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="min-vh-100" aria-busy="true" />}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}

async function Guarded({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login");
  const zero = Promise.resolve(0);
  const [quotes, messages, orders, enrollments, stock] = await Promise.all([
    can(session.role, "quotes.view") ? repo.countQuotes("nouveau").catch(() => 0) : zero,
    can(session.role, "messages.view") ? repo.countMessages("nouveau").catch(() => 0) : zero,
    can(session.role, "shop.manage") ? repo.countOrders("en_attente").catch(() => 0) : zero,
    can(session.role, "trainings.manage") ? repo.countEnrollments("preinscrit").catch(() => 0) : zero,
    can(session.role, "shop.manage") ? repo.countProducts().then((c) => c.out + c.low).catch(() => 0) : zero,
  ]);
  return (
    <AdminShell
      session={session}
      badges={{ "/admin/devis": quotes, "/admin/messages": messages, "/admin/commandes": orders, "/admin/inscriptions": enrollments }}
      notices={[
        { href: "/admin/devis?statut=nouveau", label: "Nouvelles demandes de devis", count: quotes },
        { href: "/admin/messages", label: "Messages non lus", count: messages },
        { href: "/admin/commandes?statut=en_attente", label: "Commandes à confirmer", count: orders },
        { href: "/admin/inscriptions?statut=preinscrit", label: "Préinscriptions à traiter", count: enrollments },
        { href: "/admin/produits?stock=alerte", label: "Produits en alerte de stock", count: stock },
      ]}
    >
      {children}
    </AdminShell>
  );
}
