import { requirePermission } from "@/lib/auth/session";
import { AdminHeader } from "@/components/admin/ui";
import { NewsForm } from "@/components/admin/news-form";

export const metadata = { title: "Nouvel article" };
export const instant = false; // session-bound back-office page

export default async function NewNewsPage() {
  await requirePermission("content.manage");
  return (
    <>
      <AdminHeader back={{ href: "/admin/actualites", label: "Actualités" }} title="Nouvel article" />
      <NewsForm />
    </>
  );
}
