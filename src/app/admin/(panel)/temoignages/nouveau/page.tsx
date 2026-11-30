import { requirePermission } from "@/lib/auth/session";
import { AdminHeader } from "@/components/admin/ui";
import { TestimonialForm } from "@/components/admin/testimonial-form";

export const metadata = { title: "Nouveau témoignage" };
export const instant = false; // session-bound back-office page

export default async function NewTestimonialPage() {
  await requirePermission("content.manage");
  return (
    <>
      <AdminHeader back={{ href: "/admin/temoignages", label: "Témoignages" }} title="Nouveau témoignage" />
      <TestimonialForm />
    </>
  );
}
