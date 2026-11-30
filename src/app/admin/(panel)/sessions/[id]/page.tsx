import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteSession } from "@/lib/actions/admin-commerce";
import { SessionForm } from "@/components/admin/commerce-forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { EnrollmentBadge, PageHeader, SessionBadge } from "@/components/admin/ui";

export const metadata = { title: "Session" };
export const instant = false; // session-bound back-office page

const dayFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function SessionPage({ params }: PageProps<"/admin/sessions/[id]">) {
  await requirePermission("trainings.manage");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [session, trainings, enrollments] = await Promise.all([repo.getSession(id), repo.listTrainings().catch(() => []), repo.listEnrollments(null).catch(() => [])]);
  if (!session) notFound();
  const mine = enrollments.filter((e) => e.session_id === session.id);

  return (
    <>
      <PageHeader
        back={{ href: "/admin/sessions", label: "Sessions" }}
        title={session.training_title}
        subtitle={
          <span className="d-inline-flex flex-wrap align-items-center gap-2">
            <SessionBadge status={session.status} /> {dayFmt.format(new Date(`${session.starts_on}T00:00:00Z`))}
          </span>
        }
      />
      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="card-title-sm">Participants</h2>
                <span className="small text-muted-2">
                  {session.enrolled}
                  {session.seats ? ` / ${session.seats} places` : " inscrits"}
                </span>
              </div>
              {session.seats ? (
                <div className="progress mb-3" role="progressbar" aria-label="Remplissage" aria-valuenow={session.enrolled} aria-valuemin={0} aria-valuemax={session.seats} style={{ height: 6 }}>
                  <div className="progress-bar bg-success" style={{ width: `${Math.min(100, (session.enrolled / session.seats) * 100)}%` }} />
                </div>
              ) : null}
              {mine.length ? (
                mine.map((e) => (
                  <Link key={e.id} href={`/admin/inscriptions/${e.id}`} className="list-row text-decoration-none">
                    <span className="ad-avatar">{e.full_name.slice(0, 1).toUpperCase()}</span>
                    <span className="flex-grow-1" style={{ minWidth: 0 }}>
                      <span className="list-title d-block fw-semibold text-truncate">{e.full_name}</span>
                      <span className="d-block small text-muted-2 text-truncate">
                        {e.phone} · {e.email}
                      </span>
                    </span>
                    <EnrollmentBadge status={e.status} />
                  </Link>
                ))
              ) : (
                <p className="small text-muted-2 mb-0">Aucun participant rattaché à cette session pour l’instant.</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Modifier la session</h2>
              <SessionForm session={session} trainings={trainings.map((t) => ({ id: t.id, title: t.title }))} compact />
            </div>
          </div>
          <form action={deleteSession} className="mt-3">
            <input type="hidden" name="id" value={session.id} />
            <input type="hidden" name="back" value="/admin/sessions" />
            <ConfirmSubmit message="Supprimer cette session ? Les inscriptions sont conservées (sans date).">Supprimer la session</ConfirmSubmit>
          </form>
        </div>
      </div>
    </>
  );
}
