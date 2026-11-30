import { requirePermission } from "@/lib/auth/session";
import { TestimonialForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Nouveau témoignage" };
export const instant = false; // session-bound back-office page

export default async function NewTestimonialPage() {
  await requirePermission("content.manage");
  return (
    <>
      <PageHeader back={{ href: "/admin/temoignages", label: "Témoignages" }} title="Nouveau témoignage" />
      <TestimonialForm />
    </>
  );
}
