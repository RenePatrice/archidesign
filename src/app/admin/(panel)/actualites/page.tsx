import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { newsCategoryLabel } from "@/content/news";
import { AdminHeader, ConfigNotice, Pill, Table } from "@/components/admin/ui";
import { LinkButton } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Actualités" };

export default async function AdminNewsPage() {
  await requirePermission("content.manage");
  const sb = await getServerClient();
  const { data, error } = await sb
    .from("news_posts")
    .select("id, title, slug, category, published, published_at, updated_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <AdminHeader
        title="Actualités"
        description="Tant qu’aucun article n’est publié, le site affiche les articles de conseil fournis avec le site."
        action={
          <LinkButton href="/admin/actualites/nouveau" size="sm">
            Nouvel article
          </LinkButton>
        }
      />
      {error ? (
        <ConfigNotice />
      ) : (
        <Table head={["Titre", "Catégorie", "Statut", "Modifié le"]} empty={!data?.length}>
          {data?.map((p) => (
            <tr key={p.id} className="hover:bg-ivoire/60">
              <td className="px-4 py-3">
                <Link href={`/admin/actualites/${p.id}`} className="font-semibold underline-offset-4 hover:underline">
                  {p.title}
                </Link>
                <span className="block text-xs text-encre">/{p.slug}</span>
              </td>
              <td className="px-4 py-3">{newsCategoryLabel(p.category)}</td>
              <td className="px-4 py-3">{p.published ? <Pill tone="olive">Publié</Pill> : <Pill>Brouillon</Pill>}</td>
              <td className="px-4 py-3 text-xs text-encre">{formatDateTime(p.updated_at)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
