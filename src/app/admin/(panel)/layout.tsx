import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getStaffSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/shell";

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
  return <AdminShell session={session}>{children}</AdminShell>;
}
