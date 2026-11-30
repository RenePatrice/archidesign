import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { deleteTestimonial } from "@/lib/actions/admin";
import { AdminHeader } from "@/components/admin/ui";
import { TestimonialForm, type TestimonialRecord } from "@/components/admin/testimonial-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";

export const metadata = { title: "Modifier le témoignage" };

export default async function EditTestimonialPage({ params, searchParams }: PageProps<"/admin/temoignages/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const sb = await getServerClient();
  const { data } = await sb.from("testimonials").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const item = data as TestimonialRecord;

  return (
    <>
      <AdminHeader back={{ href: "/admin/temoignages", label: "Témoignages" }} title={item.author_name} />
      <TestimonialForm item={item} created={created} />
      <form action={deleteTestimonial} className="mt-12 border-t border-charbon/10 pt-6">
        <input type="hidden" name="id" value={item.id} />
        <ConfirmSubmit message="Supprimer définitivement ce témoignage ?">Supprimer le témoignage</ConfirmSubmit>
      </form>
    </>
  );
}
