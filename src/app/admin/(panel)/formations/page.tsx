import Link from "next/link";
import { BookOpen, CalendarRange, GraduationCap, Plus, UserRoundCheck } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { trainings as catalogue } from "@/content/trainings";
import { imageSrc } from "@/content/imagery";
import { DbNotice, PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Formations" };
export const instant = false; // session-bound back-office page

export default async function AdminTrainingsPage() {
  await requirePermission("trainings.manage");
  const [trainings, sessions, enrollments] = await Promise.all([
    repo.listTrainings().catch(() => null),
    repo.listSessions(null).catch(() => []),
    repo.listEnrollments(null).catch(() => []),
  ]);
  const add = (
    <Link href="/admin/formations/nouveau" className="btn btn-primary d-inline-flex align-items-center gap-2">
      <Plus size={17} /> Nouvelle formation
    </Link>
  );
  const today = new Date().toISOString().slice(0, 10);
  const missing = catalogue.filter((c) => !trainings?.some((t) => t.slug === c.slug));

  return (
    <>
      <PageHeader title="Formations" subtitle="Le catalogue des parcours, leur programme et leurs informations pratiques." actions={add} />
      {!trainings ? (
        <DbNotice />
      ) : (
        <>
          {trainings.length ? (
            <div className="row g-3 mb-4">
              {trainings.map((t) => {
                const mine = sessions.filter((s) => s.training_id === t.id);
                const upcoming = mine.filter((s) => s.starts_on >= today && s.status !== "annulee");
                const enrolled = enrollments.filter((e) => e.training_id === t.id && e.status !== "annule").length;
                const fallback = catalogue.find((c) => c.slug === t.slug)?.image;
                const img = t.image_url ?? (fallback ? imageSrc(fallback) : null);
                return (
                  <div key={t.id} className="col-md-6 col-xxl-4">
                    <Link href={`/admin/formations/${t.id}`} className="card h-100 text-reset text-decoration-none overflow-hidden kpi">
                      <div className="position-relative" style={{ aspectRatio: "16/7", background: "var(--ad-hover)" }}>
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary URL
                          <img src={img} alt="" className="w-100 h-100" style={{ objectFit: "cover" }} />
                        ) : null}
                        <span className="position-absolute top-0 start-0 m-2">{t.published ? <Pill variant="success">Publiée</Pill> : <Pill variant="secondary">Brouillon</Pill>}</span>
                      </div>
                      <div className="card-body">
                        <div className="text-eyebrow">{t.theme ?? "Formation"}</div>
                        <h2 className="h6 fw-semibold mt-1 mb-3">{t.title}</h2>
                        <div className="d-flex flex-wrap gap-3 small text-muted-2">
                          <span className="d-inline-flex align-items-center gap-1">
                            <BookOpen size={14} /> {t.program.length} modules
                          </span>
                          <span className="d-inline-flex align-items-center gap-1">
                            <CalendarRange size={14} /> {upcoming.length} session{upcoming.length > 1 ? "s" : ""} à venir
                          </span>
                          <span className="d-inline-flex align-items-center gap-1">
                            <UserRoundCheck size={14} /> {enrolled} inscrit{enrolled > 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : null}

          {missing.length ? (
            <div className="card">
              <div className="card-body">
                <div className="d-flex gap-3 align-items-start">
                  <div className="kpi">
                    <div className="kpi-icon">
                      <GraduationCap size={18} />
                    </div>
                  </div>
                  <div className="flex-grow-1">
                    <h2 className="card-title-sm">
                      {trainings.length ? "Parcours du catalogue pas encore créés" : "Le site affiche le catalogue de base"}
                    </h2>
                    <p className="small text-muted-2 mb-3">
                      Ces parcours (issus du cahier des charges) sont affichés sur le site
                      {trainings.length ? " tant qu’aucune formation n’est publiée" : ""}. Créez-les ici, pré-remplis, pour fixer durée, tarif et
                      sessions.
                    </p>
                    <div className="d-flex flex-wrap gap-2">
                      {missing.map((c) => (
                        <Link key={c.slug} href={`/admin/formations/nouveau?modele=${c.slug}`} className="btn btn-ghost btn-sm d-inline-flex align-items-center gap-1">
                          <Plus size={14} /> {c.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
