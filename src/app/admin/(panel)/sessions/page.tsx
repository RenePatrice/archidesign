import Link from "next/link";
import { CalendarRange } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { SessionForm } from "@/components/admin/commerce-forms";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, PageHeader, StatusTabs } from "@/components/admin/ui";

export const metadata = { title: "Sessions" };
export const instant = false; // session-bound back-office page

export default async function AdminSessionsPage({ searchParams }: PageProps<"/admin/sessions">) {
  await requirePermission("trainings.manage");
  const past = (await searchParams).periode === "passees";
  const [sessions, trainings] = await Promise.all([repo.listSessions(null).catch(() => null), repo.listTrainings().catch(() => [])]);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = (sessions ?? []).filter((s) => (s.ends_on ?? s.starts_on) >= today);
  const done = (sessions ?? []).filter((s) => (s.ends_on ?? s.starts_on) < today);
  const rows = past ? done : upcoming.slice().reverse();

  return (
    <>
      <PageHeader title="Sessions" subtitle="Le calendrier des formations : dates, lieux, places et remplissage." />
      {!sessions ? (
        <DbNotice />
      ) : (
        <div className="row g-4">
          <div className="col-xl-8">
            <StatusTabs
              label="Période"
              items={[
                { href: "/admin/sessions", label: "À venir", count: upcoming.length, current: !past },
                { href: "/admin/sessions?periode=passees", label: "Passées", count: done.length, current: past },
              ]}
            />
            {rows.length ? (
              <div className="card card-table">
                <div className="card-body">
                  <DataGrid
                    rows={rows.map((s) => ({
                      id: s.id,
                      starts_on: s.starts_on,
                      training_title: s.training_title,
                      place: [s.location, s.schedule].filter(Boolean).join(" · "),
                      fill: s.seats ? `${s.enrolled} / ${s.seats}` : `${s.enrolled}`,
                      status: s.status,
                    }))}
                    order={[[0, past ? "desc" : "asc"]]}
                    columns={[
                      { key: "starts_on", title: "Début", kind: "day", href: "/admin/sessions/", priority: 1 },
                      { key: "training_title", title: "Formation", kind: "strong", sub: "place", href: "/admin/sessions/", priority: 1 },
                      { key: "fill", title: "Inscrits", priority: 3 },
                      { key: "status", title: "Statut", kind: "sessionStatus", priority: 2 },
                    ]}
                  />
                </div>
              </div>
            ) : (
              <EmptyState
                icon={<CalendarRange size={24} />}
                title={past ? "Aucune session passée" : "Aucune session à venir"}
                text="Planifiez une session : elle apparaît sur la page de la formation et dans le calendrier du site."
              />
            )}
          </div>
          <div className="col-xl-4">
            <div className="card" id="nouvelle">
              <div className="card-body">
                <h2 className="card-title-sm mb-3">Planifier une session</h2>
                {trainings.length ? (
                  <SessionForm trainings={trainings.map((t) => ({ id: t.id, title: t.title }))} compact />
                ) : (
                  <p className="small text-muted-2 mb-0">
                    Créez d’abord une formation dans <Link href="/admin/formations">Formations</Link>.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
