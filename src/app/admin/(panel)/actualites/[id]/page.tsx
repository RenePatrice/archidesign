import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { deleteNews } from "@/lib/actions/admin";
import { AdminHeader } from "@/components/admin/ui";
import { NewsForm, type NewsRecord } from "@/components/admin/news-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";

export const metadata = { title: "Modifier l’article" };

export default async function EditNewsPage({ params, searchParams }: PageProps<"/admin/actualites/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const sb = await getServerClient();
  const { data } = await sb.from("news_posts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const post = data as NewsRecord;

  return (
    <>
      <AdminHeader
        back={{ href: "/admin/actualites", label: "Actualités" }}
        title={post.title}
        action={
          post.published ? (
            <Link href={`/actualites/${post.slug}`} target="_blank" className="text-sm underline underline-offset-4">
              Voir sur le site
            </Link>
          ) : undefined
        }
      />
      <NewsForm post={post} created={created} />
      <form action={deleteNews} className="mt-12 border-t border-charbon/10 pt-6">
        <input type="hidden" name="id" value={post.id} />
        <ConfirmSubmit message="Supprimer définitivement cet article ?">Supprimer l’article</ConfirmSubmit>
      </form>
    </>
  );
}
