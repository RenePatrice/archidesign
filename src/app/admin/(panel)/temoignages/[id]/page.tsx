import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteTestimonial } from "@/lib/actions/admin";
import { TestimonialForm, type TestimonialRecord } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Modifier le témoignage" };
export const instant = false; // session-bound back-office page

export default async function EditTestimonialPage({ params, searchParams }: PageProps<"/admin/temoignages/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const item: TestimonialRecord | null = await repo.getTestimonial(id);
  if (!item) notFound();

  return (
    <>
      <PageHeader back={{ href: "/admin/temoignages", label: "Témoignages" }} title={item.author_name} />
      <TestimonialForm item={item} created={created} />
      <form action={deleteTestimonial} className="mt-4 pt-4 border-top">
        <input type="hidden" name="id" value={item.id} />
        <ConfirmSubmit message="Supprimer définitivement ce témoignage ?">Supprimer le témoignage</ConfirmSubmit>
      </form>
    </>
  );
}
