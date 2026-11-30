import Link from "next/link";
import { AlertTriangle, Package, PackageCheck, PackageX, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, Kpi, PageHeader, StatusTabs } from "@/components/admin/ui";

export const metadata = { title: "Produits" };
export const instant = false; // session-bound back-office page

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/produits">) {
  await requirePermission("shop.manage");
  const sp = await searchParams;
  const alertOnly = sp.stock === "alerte";
  const [data, counts] = await Promise.all([repo.listProducts().catch(() => null), repo.countProducts().catch(() => null)]);
  const add = (
    <Link href="/admin/produits/nouveau" className="btn btn-primary d-inline-flex align-items-center gap-2">
      <Plus size={17} /> Nouveau produit
    </Link>
  );
  const rows = (data ?? []).filter((p) => !alertOnly || (p.published && p.stock <= p.stock_alert));

  return (
    <>
      <PageHeader title="Produits" subtitle="Le catalogue de la boutique. Tant qu’aucun produit n’est en vente, le site affiche un catalogue de démonstration." actions={add} />
      {!data || !counts ? (
        <DbNotice />
      ) : !data.length ? (
        <EmptyState
          icon={<Package size={24} />}
          title="Aucun produit pour l’instant"
          text="Ajoutez vos produits avec leur prix, leur stock et une photo : ils remplaceront le catalogue de démonstration dès leur mise en vente."
          action={add}
        />
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <Kpi label="Produits" value={counts.total} hint={`${counts.published} en vente`} icon={<Package size={18} />} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="En vente" value={counts.published} icon={<PackageCheck size={18} />} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="Stock faible" value={counts.low} icon={<AlertTriangle size={18} />} href="/admin/produits?stock=alerte" />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="En rupture" value={counts.out} icon={<PackageX size={18} />} href="/admin/produits?stock=alerte" accent={counts.out > 0} />
            </div>
          </div>
          <StatusTabs
            label="Filtrer les produits"
            items={[
              { href: "/admin/produits", label: "Tous", count: data.length, current: !alertOnly },
              { href: "/admin/produits?stock=alerte", label: "Alerte de stock", count: counts.low + counts.out, current: alertOnly },
            ]}
          />
          <div className="card card-table">
            <div className="card-body">
              <DataGrid
                rows={rows.map((p) => ({
                  id: p.id,
                  image: p.images[0] ?? null,
                  title: p.title,
                  unit: p.unit ? `${p.category_title ?? ""} · ${p.unit}` : p.category_title,
                  price: p.price_gnf,
                  stock: p.stock,
                  stock_alert: p.stock_alert,
                  published: p.published,
                  updated_at: p.updated_at,
                }))}
                order={[[6, "desc"]]}
                columns={[
                  { key: "image", title: "", kind: "image", sortable: false, width: "3.5rem", href: "/admin/produits/", priority: 4 },
                  { key: "title", title: "Produit", kind: "strong", sub: "unit", href: "/admin/produits/", priority: 1 },
                  { key: "price", title: "Prix", kind: "gnf", priority: 2 },
                  { key: "stock", title: "Stock", kind: "stock", priority: 3 },
                  { key: "published", title: "Statut", kind: "published", priority: 3 },
                  { key: "stock_alert", title: "Seuil", priority: 6 },
                  { key: "updated_at", title: "Modifié le", kind: "datetime", priority: 5 },
                ]}
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}
