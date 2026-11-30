import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { trainings as catalogue } from "@/content/trainings";
import { EnrollmentStatusForm } from "@/components/admin/commerce-forms";
import { EnrollmentBadge, PageHeader } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Inscription" };
export const instant = false; // session-bound back-office page

const dayFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function EnrollmentPage({ params }: PageProps<"/admin/inscriptions/[id]">) {
  await requirePermission("trainings.manage");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const e = await repo.getEnrollment(id);
  if (!e) notFound();
  const phone = e.phone.replace(/[^\d+]/g, "");
  const training = e.training_title ?? catalogue.find((c) => c.slug === e.training_slug)?.title ?? e.training_slug ?? "—";

  return (
    <>
      <PageHeader
        back={{ href: "/admin/inscriptions", label: "Inscriptions" }}
        title={e.full_name}
        subtitle={
          <span className="d-inline-flex flex-wrap align-items-center gap-2">
            <EnrollmentBadge status={e.status} /> Reçue le {formatDateTime(e.created_at)}
          </span>
        }
      />
      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card mb-4">
            <div className="card-body">
              <dl className="row mb-0">
                <dt className="col-sm-4 text-muted-2 fw-medium small">Formation</dt>
                <dd className="col-sm-8 fw-semibold">{e.training_id ? <Link href={`/admin/formations/${e.training_id}`}>{training}</Link> : training}</dd>
                <dt className="col-sm-4 text-muted-2 fw-medium small">Session souhaitée</dt>
                <dd className="col-sm-8">
                  {e.session_id && e.session_starts_on ? <Link href={`/admin/sessions/${e.session_id}`}>{dayFmt.format(new Date(`${e.session_starts_on}T00:00:00Z`))}</Link> : "Prochaine session / non précisée"}
                </dd>
                <dt className="col-sm-4 text-muted-2 fw-medium small">Téléphone</dt>
                <dd className="col-sm-8">{e.phone}</dd>
                <dt className="col-sm-4 text-muted-2 fw-medium small">E-mail</dt>
                <dd className="col-sm-8 mb-0">{e.email}</dd>
              </dl>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h2 className="card-title-sm mb-2">Message</h2>
              <p className="mb-0" style={{ whiteSpace: "pre-line" }}>
                {e.message || <span className="text-muted-2">Aucun message.</span>}
              </p>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card mb-4">
            <div className="card-body">
              <EnrollmentStatusForm id={e.id} status={e.status} />
            </div>
          </div>
          <div className="card">
            <div className="card-body d-grid gap-2">
              <a href={`tel:${phone}`} className="btn btn-ghost btn-sm d-flex align-items-center gap-2">
                <Phone size={15} /> Appeler
              </a>
              <a href={`https://wa.me/${phone.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm d-flex align-items-center gap-2">
                <MessageCircle size={15} /> WhatsApp
              </a>
              <a href={`mailto:${e.email}?subject=${encodeURIComponent(`Votre préinscription — ${training}`)}`} className="btn btn-ghost btn-sm d-flex align-items-center gap-2">
                <Mail size={15} /> Écrire un e-mail
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
