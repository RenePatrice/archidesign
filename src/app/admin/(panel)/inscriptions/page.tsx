import { CalendarCheck, GraduationCap, UserRoundCheck, UserRoundPlus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { ENROLLMENT_STATUS, trainings as catalogue } from "@/content/trainings";
import { DataGrid } from "@/components/admin/data-table";
import { DbNotice, EmptyState, Kpi, PageHeader, StatusTabs } from "@/components/admin/ui";

export const metadata = { title: "Inscriptions" };
export const instant = false; // session-bound back-office page

const statuses = Object.keys(ENROLLMENT_STATUS) as (keyof typeof ENROLLMENT_STATUS)[];

function trainingLabel(title: string | null, slug: string | null) {
  return title ?? catalogue.find((c) => c.slug === slug)?.title ?? slug ?? "—";
}

export default async function AdminEnrollmentsPage({ searchParams }: PageProps<"/admin/inscriptions">) {
  await requirePermission("trainings.manage");
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && (statuses as string[]).includes(sp.statut) ? sp.statut : null;
  const [rows, counts, weeks] = await Promise.all([
    repo.listEnrollments(statut).catch(() => null),
    Promise.all(statuses.map((s) => repo.countEnrollments(s).catch(() => 0))),
    repo.enrollmentsPerWeek(12).catch(() => []),
  ]);
  const count = (s: string) => counts[(statuses as string[]).indexOf(s)] ?? 0;
  const total = counts.reduce((a, b) => a + b, 0);
  const last = weeks.at(-1)?.count ?? 0;
  const prev = weeks.at(-2)?.count ?? 0;

  return (
    <>
      <PageHeader title="Inscriptions" subtitle="Préinscriptions reçues depuis les pages formations du site, et suivi des participants." />
      {!rows ? (
        <DbNotice />
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <Kpi label="À rappeler" value={count("preinscrit")} hint="Préinscriptions en attente" icon={<UserRoundPlus size={18} />} href="/admin/inscriptions?statut=preinscrit" accent={count("preinscrit") > 0} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="Inscrits confirmés" value={count("inscrit")} icon={<UserRoundCheck size={18} />} href="/admin/inscriptions?statut=inscrit" />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="En formation" value={count("en_cours")} icon={<GraduationCap size={18} />} />
            </div>
            <div className="col-6 col-xl-3">
              <Kpi label="Cette semaine" value={last} delta={last - prev} trend={weeks.map((w) => w.count)} icon={<CalendarCheck size={18} />} />
            </div>
          </div>
          <StatusTabs
            label="Filtrer par statut"
            items={[
              { href: "/admin/inscriptions", label: "Toutes", count: total, current: !statut },
              ...statuses.map((s) => ({ href: `/admin/inscriptions?statut=${s}`, label: ENROLLMENT_STATUS[s], count: count(s), current: statut === s })),
            ]}
          />
          {rows.length ? (
            <div className="card card-table">
              <div className="card-body">
                <DataGrid
                  rows={rows.map((e) => ({
                    id: e.id,
                    full_name: e.full_name,
                    contact: `${e.phone} · ${e.email}`,
                    training: trainingLabel(e.training_title, e.training_slug),
                    session: e.session_starts_on,
                    status: e.status,
                    created_at: e.created_at,
                  }))}
                  order={[[5, "desc"]]}
                  columns={[
                    { key: "full_name", title: "Participant", kind: "strong", sub: "contact", href: "/admin/inscriptions/", priority: 1 },
                    { key: "training", title: "Formation", priority: 2 },
                    { key: "session", title: "Session", kind: "day", priority: 5 },
                    { key: "status", title: "Statut", kind: "enrollmentStatus", priority: 2 },
                    { key: "created_at", title: "Reçue le", kind: "datetime", priority: 4 },
                  ]}
                />
              </div>
            </div>
          ) : (
            <EmptyState icon={<UserRoundPlus size={24} />} title={statut ? "Aucune inscription avec ce statut" : "Aucune préinscription pour l’instant"} text="Les préinscriptions envoyées depuis les pages formations du site apparaîtront ici." />
          )}
        </>
      )}
    </>
  );
}
