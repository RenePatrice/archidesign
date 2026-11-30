import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { newsCategoryLabel } from "@/content/news";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Actualités" };
export const instant = false; // session-bound back-office page

export default async function AdminNewsPage() {
  await requirePermission("content.manage");
  const data = await repo.listNews().catch(() => null);
  const add = (
    <Link href="/admin/actualites/nouveau" className="btn btn-primary d-inline-flex align-items-center gap-2">
      <Plus size={18} /> Nouvel article
    </Link>
  );
  return (
    <>
      <PageHeader title="Actualités" subtitle="Le journal du site. Tant qu’aucun article n’est publié, le site affiche les articles de conseil fournis." actions={add} />
      {!data ? (
        <DbNotice />
      ) : !data.length ? (
        <EmptyState title="Aucun article" text="Partagez conseils, tendances et nouvelles de l’entreprise." action={add} />
      ) : (
        <div className="card card-table">
          <div className="card-body">
            <DataGrid
              rows={data.map((p) => ({ id: p.id, title: p.title, excerpt: p.excerpt, category: newsCategoryLabel(p.category), published: p.published, updated_at: p.updated_at }))}
              order={[[3, "desc"]]}
              columns={[
                { key: "title", title: "Titre", kind: "strong", sub: "excerpt", href: "/admin/actualites/", priority: 1 },
                { key: "category", title: "Catégorie", priority: 3 },
                { key: "published", title: "Statut", kind: "published", priority: 2 },
                { key: "updated_at", title: "Modifié le", kind: "datetime", priority: 4 },
              ]}
            />
          </div>
        </div>
      )}
    </>
  );
}
