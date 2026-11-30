import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { AdminHeader, ConfigNotice, Table } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Journal d’audit" };
export const instant = false;

export default async function AuditPage() {
  await requirePermission("audit.view");
  const data = await repo.listAudit(200).catch(() => null);

  return (
    <>
      <AdminHeader title="Journal d’audit" description="Les 200 dernières actions administratives sensibles." />
      {!data ? (
        <ConfigNotice />
      ) : (
        <Table head={["Date", "Utilisateur", "Action", "Élément", "Détails"]} empty={!data?.length}>
          {data?.map((row) => {
            return (
              <tr key={row.id}>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-encre">{formatDateTime(row.created_at)}</td>
                <td className="px-4 py-3">{row.actor_name ?? "—"}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.action}</td>
                <td className="px-4 py-3 text-xs">
                  {row.entity}
                  {row.entity_id ? <span className="block text-encre">{String(row.entity_id).slice(0, 8)}…</span> : null}
                </td>
                <td className="px-4 py-3 font-mono text-[0.7rem] text-encre">{JSON.stringify(row.details)}</td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}
