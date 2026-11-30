import { requirePermission } from "@/lib/auth/session";
import { ProjectForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Nouvelle réalisation" };
export const instant = false; // session-bound back-office page

export default async function NewProjectPage() {
  await requirePermission("content.manage");
  return (
    <>
      <PageHeader back={{ href: "/admin/realisations", label: "Réalisations" }} title="Nouvelle réalisation" />
      <ProjectForm />
    </>
  );
}
