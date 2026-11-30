import { Banknote, Clock, ShoppingCart, Truck } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { ORDER_STATUS } from "@/content/shop";
import { Chart } from "@/components/admin/charts";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, formatGnfShort, Kpi, PageHeader, StatusTabs } from "@/components/admin/ui";

export const metadata = { title: "Commandes" };
export const instant = false; // session-bound back-office page

const weekFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" });
const statuses = Object.keys(ORDER_STATUS) as (keyof typeof ORDER_STATUS)[];

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  await requirePermission("shop.manage");
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && (statuses as string[]).includes(sp.statut) ? sp.statut : null;
  const [orders, counts, weeks] = await Promise.all([
    repo.listOrders(statut).catch(() => null),
    Promise.all(statuses.map((s) => repo.countOrders(s).catch(() => 0))),
    repo.ordersPerWeek(12).catch(() => []),
  ]);
  const count = (s: string) => counts[(statuses as string[]).indexOf(s)] ?? 0;
  const total = counts.reduce((a, b) => a + b, 0);
  const revenue = weeks.reduce((n, w) => n + w.total, 0);
  const last = weeks.at(-1)?.count ?? 0;
  const prev = weeks.at(-2)?.count ?? 0;

  return (
    <>
      <PageHeader title="Commandes" subtitle="Commandes passées sur la boutique en ligne. Confirmez la disponibilité puis suivez la livraison." />
      {!orders ? (
        <DbNotice />
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <Kpi label="À confirmer" value={count("en_attente")} hint="Rappeler le client" icon={<Clock size={18} />} href="/admin/commandes?statut=en_attente" accent={count("en_attente") > 0} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="En préparation / livraison" value={count("confirmee") + count("payee") + count("expediee")} icon={<Truck size={18} />} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="Cette semaine" value={last} delta={last - prev} trend={weeks.map((w) => w.count)} icon={<ShoppingCart size={18} />} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="Montant sur 12 semaines" value={formatGnfShort(revenue)} hint="Hors commandes annulées" trend={weeks.map((w) => w.total)} icon={<Banknote size={18} />} />
            </div>
          </div>

          {total ? (
            <div className="card mb-4">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <h2 className="card-title-sm">Commandes par semaine</h2>
                  <span className="text-muted-2 small">12 semaines</span>
                </div>
                <Chart type="columns" name="Commandes" height={200} data={weeks.map((w) => ({ label: weekFmt.format(new Date(`${w.week}T00:00:00Z`)), value: w.count }))} />
              </div>
            </div>
          ) : null}

          <StatusTabs
            label="Filtrer par statut"
            items={[
              { href: "/admin/commandes", label: "Toutes", count: total, current: !statut },
              ...statuses.map((s) => ({ href: `/admin/commandes?statut=${s}`, label: ORDER_STATUS[s], count: count(s), current: statut === s })),
            ]}
          />
          {!orders.length ? (
            <EmptyState
              icon={<ShoppingCart size={24} />}
              title={statut ? "Aucune commande avec ce statut" : "Aucune commande pour l’instant"}
              text="Les commandes passées depuis la boutique du site apparaîtront ici, avec le détail des articles et les coordonnées du client."
            />
          ) : (
            <div className="card card-table">
              <div className="card-body">
                <DataGrid
                  rows={orders.map((o) => ({
                    id: o.id,
                    order_number: o.order_number + (o.is_demo ? " · démo" : ""),
                    full_name: o.full_name,
                    contact: `${o.phone} · ${o.email}`,
                    items: `${o.items_count} article${o.items_count > 1 ? "s" : ""}`,
                    delivery: o.delivery_mode === "livraison" ? `Livraison${o.city ? ` · ${o.city}` : ""}` : "Retrait",
                    total: o.total_gnf,
                    status: o.status,
                    created_at: o.created_at,
                  }))}
                  order={[[6, "desc"]]}
                  columns={[
                    { key: "full_name", title: "Client", kind: "strong", sub: "contact", href: "/admin/commandes/", priority: 1 },
                    { key: "order_number", title: "N°", kind: "mono", href: "/admin/commandes/", priority: 4 },
                    { key: "items", title: "Articles", priority: 6 },
                    { key: "delivery", title: "Mode", priority: 5 },
                    { key: "total", title: "Total", kind: "gnf", priority: 3 },
                    { key: "status", title: "Statut", kind: "orderStatus", priority: 2 },
                    { key: "created_at", title: "Passée le", kind: "datetime", priority: 5 },
                  ]}
                />
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
