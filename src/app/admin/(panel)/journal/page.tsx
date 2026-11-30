import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { AdminHeader, ConfigNotice, Table } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Journal d’audit" };

export default async function AuditPage() {
  await requirePermission("audit.view");
  const sb = await getServerClient();
  const { data, error } = await sb
    .from("audit_log")
    .select("id, action, entity, entity_id, details, created_at, actor:profiles(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <AdminHeader title="Journal d’audit" description="Les 200 dernières actions administratives sensibles." />
      {error ? (
        <ConfigNotice />
      ) : (
        <Table head={["Date", "Utilisateur", "Action", "Élément", "Détails"]} empty={!data?.length}>
          {data?.map((row) => {
            const actor = (Array.isArray(row.actor) ? row.actor[0] : row.actor) as { full_name: string | null; email: string | null } | null;
            return (
              <tr key={row.id}>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-encre">{formatDateTime(row.created_at)}</td>
                <td className="px-4 py-3">{actor?.full_name ?? actor?.email ?? "—"}</td>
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
