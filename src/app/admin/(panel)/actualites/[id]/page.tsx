import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ExternalLink } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteNews } from "@/lib/actions/admin";
import { NewsForm, type NewsRecord } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Modifier l’article" };
export const instant = false; // session-bound back-office page

export default async function EditNewsPage({ params, searchParams }: PageProps<"/admin/actualites/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const post: NewsRecord | null = await repo.getNews(id);
  if (!post) notFound();

  return (
    <>
      <PageHeader
        back={{ href: "/admin/actualites", label: "Actualités" }}
        title={post.title}
        actions={
          post.published ? (
            <Link href={`/actualites/${post.slug}`} target="_blank" className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1">
              Voir sur le site <ExternalLink size={14} />
            </Link>
          ) : undefined
        }
      />
      <NewsForm post={post} created={created} />
      <form action={deleteNews} className="mt-4 pt-4 border-top">
        <input type="hidden" name="id" value={post.id} />
        <ConfirmSubmit message="Supprimer définitivement cet article ?">Supprimer l’article</ConfirmSubmit>
      </form>
    </>
  );
}
