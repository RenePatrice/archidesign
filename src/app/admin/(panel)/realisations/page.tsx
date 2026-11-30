import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { categoryLabel } from "@/content/projects";
import { AdminHeader, ConfigNotice, Pill, Table } from "@/components/admin/ui";
import { LinkButton } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Réalisations" };

export default async function AdminProjectsPage() {
  await requirePermission("content.manage");
  const sb = await getServerClient();
  const { data, error } = await sb
    .from("projects")
    .select("id, title, slug, category, published, featured, updated_at")
    .order("sort_order")
    .order("created_at", { ascending: false });

  return (
    <>
      <AdminHeader
        title="Réalisations"
        description="Tant qu’aucune réalisation n’est publiée, le site affiche des fiches « Exemple ». Publiez vos projets réels pour les remplacer."
        action={
          <LinkButton href="/admin/realisations/nouveau" size="sm">
            Nouvelle réalisation
          </LinkButton>
        }
      />
      {error ? (
        <ConfigNotice />
      ) : (
        <Table head={["Titre", "Catégorie", "Statut", "Modifiée le"]} empty={!data?.length}>
          {data?.map((p) => (
            <tr key={p.id} className="hover:bg-ivoire/60">
              <td className="px-4 py-3">
                <Link href={`/admin/realisations/${p.id}`} className="font-semibold underline-offset-4 hover:underline">
                  {p.title}
                </Link>
                <span className="block text-xs text-encre">/{p.slug}</span>
              </td>
              <td className="px-4 py-3">{categoryLabel(p.category)}</td>
              <td className="space-x-2 px-4 py-3">
                {p.published ? <Pill tone="olive">Publiée</Pill> : <Pill>Brouillon</Pill>}
                {p.featured ? <Pill tone="terracotta">En avant</Pill> : null}
              </td>
              <td className="px-4 py-3 text-xs text-encre">{formatDateTime(p.updated_at)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
