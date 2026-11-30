import { requirePermission } from "@/lib/auth/session";
import { AdminHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata = { title: "Nouvelle réalisation" };

export default async function NewProjectPage() {
  await requirePermission("content.manage");
  return (
    <>
      <AdminHeader back={{ href: "/admin/realisations", label: "Réalisations" }} title="Nouvelle réalisation" />
      <ProjectForm />
    </>
  );
}
