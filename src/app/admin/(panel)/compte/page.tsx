import { requirePermission } from "@/lib/auth/session";
import { roleLabels } from "@/lib/auth/permissions";
import { PasswordForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Mon compte" };
export const instant = false; // session-bound back-office page

export default async function AccountPage() {
  const session = await requirePermission("dashboard.view");
  return (
    <>
      <PageHeader title="Mon compte" subtitle={`${session.fullName ?? session.email} · ${roleLabels[session.role]}`} />
      <div className="card">
        <div className="card-body">
          <div className="text-eyebrow mb-3">Changer mon mot de passe</div>
          <PasswordForm />
        </div>
      </div>
    </>
  );
}
