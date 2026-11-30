import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Témoignages" };
export const instant = false; // session-bound back-office page

export default async function AdminTestimonialsPage() {
  await requirePermission("content.manage");
  const data = await repo.listTestimonials().catch(() => null);
  const add = (
    <Link href="/admin/temoignages/nouveau" className="btn btn-primary d-inline-flex align-items-center gap-2">
      <Plus size={18} /> Nouveau témoignage
    </Link>
  );
  return (
    <>
      <PageHeader
        title="Témoignages"
        subtitle="Authentiques uniquement, publiés avec l’accord écrit de leur auteur. La section reste masquée sur le site tant qu’aucun n’est publié."
        actions={add}
      />
      {!data ? (
        <DbNotice />
      ) : !data.length ? (
        <EmptyState title="Aucun témoignage" text="Ajoutez les retours de vos clients, avec leur accord écrit." action={add} />
      ) : (
        <div className="card card-table">
          <div className="card-body">
            <DataGrid
              rows={data.map((t) => ({
                id: t.id,
                author_name: t.author_name,
                author_role: t.author_role,
                content: t.content,
                consent_confirmed: t.consent_confirmed,
                published: t.published,
                updated_at: t.updated_at,
              }))}
              order={[[4, "desc"]]}
              columns={[
                { key: "author_name", title: "Auteur", kind: "strong", sub: "author_role", href: "/admin/temoignages/", priority: 1 },
                { key: "content", title: "Extrait", className: "text-truncate", width: "40%", priority: 4 },
                { key: "published", title: "Statut", kind: "published", priority: 2 },
                { key: "consent_confirmed", title: "Accord écrit", kind: "bool", priority: 3 },
                { key: "updated_at", title: "Modifié le", kind: "datetime", priority: 5 },
              ]}
            />
          </div>
        </div>
      )}
    </>
  );
}
