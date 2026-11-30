import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Journal d’audit" };
export const instant = false; // session-bound back-office page

export default async function AuditPage() {
  await requirePermission("audit.view");
  const data = await repo.listAudit(1000).catch(() => null);
  return (
    <>
      <PageHeader title="Journal d’audit" subtitle="Les 1 000 dernières actions sensibles : connexions, modifications, suppressions, comptes." />
      {!data ? (
        <DbNotice />
      ) : (
        <div className="card card-table">
          <div className="card-body">
            <DataGrid
              rows={data.map((r) => ({
                id: String(r.id),
                created_at: r.created_at,
                actor: r.actor_name ?? "—",
                action: r.action,
                entity: r.entity,
                details: Object.keys(r.details ?? {}).length ? JSON.stringify(r.details) : "",
              }))}
              order={[[0, "desc"]]}
              pageLength={50}
              columns={[
                { key: "created_at", title: "Date", kind: "datetime", priority: 1 },
                { key: "actor", title: "Utilisateur", priority: 2 },
                { key: "action", title: "Action", kind: "mono", priority: 1 },
                { key: "entity", title: "Élément", priority: 3 },
                { key: "details", title: "Détails", kind: "mono", priority: 4 },
              ]}
            />
          </div>
        </div>
      )}
    </>
  );
}
