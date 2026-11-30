import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { categoryLabel } from "@/content/projects";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Réalisations" };
export const instant = false; // session-bound back-office page

export default async function AdminProjectsPage() {
  await requirePermission("content.manage");
  const data = await repo.listProjects().catch(() => null);
  const add = (
    <Link href="/admin/realisations/nouveau" className="btn btn-primary d-inline-flex align-items-center gap-2">
      <Plus size={18} /> Nouvelle réalisation
    </Link>
  );
  return (
    <>
      <PageHeader title="Réalisations" subtitle="Le portfolio du site. Tant qu’aucune réalisation n’est publiée, le site affiche des fiches « Exemple »." actions={add} />
      {!data ? (
        <DbNotice />
      ) : !data.length ? (
        <EmptyState title="Aucune réalisation" text="Ajoutez vos projets livrés : ils remplaceront les fiches « Exemple » dès leur publication." action={add} />
      ) : (
        <div className="card card-table">
          <div className="card-body">
            <DataGrid
              rows={data.map((p) => ({ id: p.id, title: p.title, slug: `/${p.slug}`, category: categoryLabel(p.category), published: p.published, featured: p.featured, updated_at: p.updated_at }))}
              order={[[4, "desc"]]}
              columns={[
                { key: "title", title: "Titre", kind: "strong", sub: "slug", href: "/admin/realisations/", priority: 1 },
                { key: "category", title: "Catégorie", priority: 3 },
                { key: "published", title: "Statut", kind: "published", priority: 2 },
                { key: "featured", title: "En avant", kind: "bool", priority: 5 },
                { key: "updated_at", title: "Modifiée le", kind: "datetime", priority: 4 },
              ]}
            />
          </div>
        </div>
      )}
    </>
  );
}
