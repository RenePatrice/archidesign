import { requirePermission } from "@/lib/auth/session";
import { NewsForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Nouvel article" };
export const instant = false; // session-bound back-office page

export default async function NewNewsPage() {
  await requirePermission("content.manage");
  return (
    <>
      <PageHeader back={{ href: "/admin/actualites", label: "Actualités" }} title="Nouvel article" />
      <NewsForm />
    </>
  );
}
