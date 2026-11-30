import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ExternalLink } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteTraining } from "@/lib/actions/admin-commerce";
import { SessionForm, TrainingForm } from "@/components/admin/commerce-forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader, SessionBadge } from "@/components/admin/ui";

export const metadata = { title: "Modifier la formation" };
export const instant = false; // session-bound back-office page

const dayFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const day = (iso: string) => dayFmt.format(new Date(`${iso}T00:00:00Z`));

export default async function EditTrainingPage({ params, searchParams }: PageProps<"/admin/formations/[id]">) {
  await requirePermission("trainings.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const [training, sessions] = await Promise.all([repo.getTraining(id), repo.listSessions(id).catch(() => [])]);
  if (!training) notFound();

  return (
    <>
      <PageHeader
        back={{ href: "/admin/formations", label: "Formations" }}
        title={training.title}
        actions={
          training.published ? (
            <Link href={`/formations/${training.slug}`} target="_blank" className="btn btn-ghost btn-sm d-inline-flex align-items-center gap-1">
              Voir sur le site <ExternalLink size={14} />
            </Link>
          ) : undefined
        }
      />
      <TrainingForm training={training} created={created} />

      <div className="row g-4 mt-1">
        <div className="col-xl-8">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Sessions</h2>
              {sessions.length ? (
                <div>
                  {sessions.map((s) => (
                    <Link key={s.id} href={`/admin/sessions/${s.id}`} className="list-row text-decoration-none">
                      <div className="text-center rounded-3 px-2 py-1 flex-shrink-0" style={{ background: "var(--ad-hover)", minWidth: 64 }}>
                        <div className="fw-bold">{s.starts_on.slice(8, 10)}</div>
                        <div className="small text-muted-2">{day(s.starts_on).split(" ")[1]}</div>
                      </div>
                      <div className="flex-grow-1" style={{ minWidth: 0 }}>
                        <div className="list-title fw-semibold">
                          {day(s.starts_on)}
                          {s.ends_on ? ` → ${day(s.ends_on)}` : ""}
                        </div>
                        <div className="small text-muted-2 text-truncate">{[s.location, s.schedule].filter(Boolean).join(" · ") || "Lieu et horaires à préciser"}</div>
                      </div>
                      <div className="text-end small">
                        <SessionBadge status={s.status} />
                        <div className="text-muted-2 mt-1">
                          {s.enrolled}
                          {s.seats ? ` / ${s.seats}` : ""} inscrit{s.enrolled > 1 ? "s" : ""}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="small text-muted-2 mb-0">Aucune session planifiée. Le site indique « dates à venir » et invite à se préinscrire.</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Planifier une session</h2>
              <SessionForm trainings={[]} fixedTraining={training.id} compact />
            </div>
          </div>
        </div>
      </div>

      <form action={deleteTraining} className="mt-4 pt-4 border-top">
        <input type="hidden" name="id" value={training.id} />
        <ConfirmSubmit message="Supprimer définitivement cette formation et ses sessions ? Les inscriptions sont conservées.">Supprimer la formation</ConfirmSubmit>
      </form>
    </>
  );
}
