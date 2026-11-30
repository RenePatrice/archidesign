import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { AdminHeader, ConfigNotice, Pill, Table } from "@/components/admin/ui";
import { LinkButton } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Témoignages" };

export default async function AdminTestimonialsPage() {
  await requirePermission("content.manage");
  const sb = await getServerClient();
  const { data, error } = await sb
    .from("testimonials")
    .select("id, author_name, author_role, content, consent_confirmed, published, updated_at")
    .order("sort_order")
    .order("created_at", { ascending: false });

  return (
    <>
      <AdminHeader
        title="Témoignages"
        description="Témoignages authentiques uniquement, modérés et publiés avec l’accord écrit de leur auteur. La section est masquée sur le site tant qu’aucun n’est publié."
        action={
          <LinkButton href="/admin/temoignages/nouveau" size="sm">
            Nouveau témoignage
          </LinkButton>
        }
      />
      {error ? (
        <ConfigNotice />
      ) : (
        <Table head={["Auteur", "Extrait", "Statut", "Modifié le"]} empty={!data?.length}>
          {data?.map((t) => (
            <tr key={t.id} className="hover:bg-ivoire/60">
              <td className="px-4 py-3">
                <Link href={`/admin/temoignages/${t.id}`} className="font-semibold underline-offset-4 hover:underline">
                  {t.author_name}
                </Link>
                {t.author_role ? <span className="block text-xs text-encre">{t.author_role}</span> : null}
              </td>
              <td className="max-w-md truncate px-4 py-3 text-encre">{t.content}</td>
              <td className="space-x-2 px-4 py-3">
                {t.published ? <Pill tone="olive">Publié</Pill> : <Pill>En attente</Pill>}
                {!t.consent_confirmed ? <Pill tone="terracotta">Accord manquant</Pill> : null}
              </td>
              <td className="px-4 py-3 text-xs text-encre">{formatDateTime(t.updated_at)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
