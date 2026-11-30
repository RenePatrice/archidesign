import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { quoteStatuses } from "@/lib/status";
import { getPole } from "@/content/poles";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, PageHeader, StatusTabs } from "@/components/admin/ui";

export const metadata = { title: "Demandes de devis" };
export const instant = false; // session-bound back-office page

export default async function DevisListPage({ searchParams }: PageProps<"/admin/devis">) {
  await requirePermission("quotes.view");
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && quoteStatuses.some((s) => s.value === sp.statut) ? sp.statut : null;

  const [result, counts] = await Promise.all([
    repo.listQuotes({ status: statut, q: "", limit: 2000 }).catch(() => null),
    Promise.all(quoteStatuses.map((s) => repo.countQuotes(s.value).catch(() => 0))),
  ]);
  const active = counts.reduce((n, c, i) => (quoteStatuses[i].value === "archive" ? n : n + c), 0);
  const filters = [{ value: null as string | null, label: "Actives", count: active }, ...quoteStatuses.map((s, i) => ({ value: s.value as string | null, label: s.label, count: counts[i] }))];

  return (
    <>
      <PageHeader title="Demandes de devis" subtitle="Toutes les demandes reçues via le formulaire du site." />

      <StatusTabs
        label="Filtrer par statut"
        items={filters.map((f) => ({ href: f.value ? `/admin/devis?statut=${f.value}` : "/admin/devis", label: f.label, count: f.count, current: statut === f.value }))}
      />

      {!result ? (
        <DbNotice />
      ) : !result.rows.length ? (
        <EmptyState
          title={statut ? "Aucune demande avec ce statut" : "Aucune demande pour le moment"}
          text="Les demandes envoyées depuis le formulaire de devis du site apparaîtront ici."
          action={
            statut ? (
              <Link href="/admin/devis" className="btn btn-outline-primary btn-sm">
                Voir les demandes actives
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="card card-table">
          <div className="card-body">
            <DataGrid
              rows={result.rows.map((r) => ({
                id: r.id,
                tracking_number: r.tracking_number,
                full_name: r.full_name,
                email: r.email,
                pole: getPole(r.pole)?.shortTitle ?? r.pole,
                status: r.status,
                created_at: r.created_at,
              }))}
              order={[[4, "desc"]]}
              columns={[
                { key: "full_name", title: "Demandeur", kind: "strong", sub: "email", href: "/admin/devis/", priority: 1 },
                { key: "tracking_number", title: "N° de suivi", kind: "mono", href: "/admin/devis/", priority: 3 },
                { key: "pole", title: "Pôle", priority: 4 },
                { key: "status", title: "Statut", kind: "quoteStatus", priority: 2 },
                { key: "created_at", title: "Reçue le", kind: "datetime", priority: 5 },
              ]}
            />
          </div>
        </div>
      )}
    </>
  );
}
