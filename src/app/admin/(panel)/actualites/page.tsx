import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { newsCategoryLabel } from "@/content/news";
import { AdminHeader, ConfigNotice, EmptyState, Pill, Table } from "@/components/admin/ui";
import { LinkButton } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Actualités" };
export const instant = false; // session-bound back-office page

export default async function AdminNewsPage() {
  await requirePermission("content.manage");
  const data = await repo.listNews().catch(() => null);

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
      {!data ? (
        <ConfigNotice />
      ) : !data.length ? (
        <EmptyState
          title="Aucun article"
          text="Le site affiche les articles de conseil fournis tant qu’aucun article n’est publié ici."
          action={
            <LinkButton href="/admin/actualites/nouveau" size="sm">
              Nouvel article
            </LinkButton>
          }
        />
      ) : (
        <Table head={["Titre", "Catégorie", "Statut", "Modifié le"]}>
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
