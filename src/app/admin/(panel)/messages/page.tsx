import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { messageStatuses } from "@/lib/status";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, PageHeader, StatusTabs } from "@/components/admin/ui";

export const metadata = { title: "Messages" };
export const instant = false; // session-bound back-office page

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requirePermission("messages.view");
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && messageStatuses.some((s) => s.value === sp.statut) ? sp.statut : null;
  const data = await repo.listMessages(statut).catch(() => null);

  return (
    <>
      <PageHeader title="Messages" subtitle="Messages reçus via la page Contact." />
      <StatusTabs
        label="Filtrer par statut"
        items={[{ value: null as string | null, label: "Actifs" }, ...messageStatuses].map((s) => ({ href: s.value ? `/admin/messages?statut=${s.value}` : "/admin/messages", label: s.label, current: statut === s.value }))}
      />
      {!data ? (
        <DbNotice />
      ) : !data.length ? (
        <EmptyState title={statut ? "Aucun message avec ce statut" : "Boîte de réception vide"} text="Les messages envoyés depuis la page Contact apparaîtront ici." />
      ) : (
        <div className="card card-table">
          <div className="card-body">
            <DataGrid
              rows={data.map((m) => ({ id: m.id, subject: m.subject, full_name: m.full_name, email: m.email, message: m.message, status: m.status, created_at: m.created_at }))}
              order={[[3, "desc"]]}
              columns={[
                { key: "subject", title: "Objet", kind: "strong", sub: "message", href: "/admin/messages/", priority: 1 },
                { key: "full_name", title: "Expéditeur", sub: "email", priority: 3 },
                { key: "status", title: "Statut", kind: "messageStatus", priority: 2 },
                { key: "created_at", title: "Reçu le", kind: "datetime", priority: 4 },
              ]}
            />
          </div>
        </div>
      )}
    </>
  );
}
