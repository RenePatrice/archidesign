import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Download, ExternalLink, FileText, Mail, MessageCircle, Phone } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { deleteQuote } from "@/lib/actions/admin";
import { getPole, getService } from "@/content/poles";
import { quoteStatusLabel } from "@/lib/status";
import { QuoteUpdateForm } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader, QuoteBadge } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Demande de devis" };
export const instant = false; // session-bound back-office page

const flow = ["nouveau", "en_cours", "devis_envoye", "accepte"];
const contactLabels: Record<string, string> = { telephone: "Téléphone", whatsapp: "WhatsApp", email: "E-mail" };

export default async function DevisDetailPage({ params }: PageProps<"/admin/devis/[id]">) {
  const session = await requirePermission("quotes.view");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [q, files, history] = await Promise.all([repo.getQuote(id), repo.listAttachments(id), repo.listHistory(id)]);
  if (!q) notFound();

  const found = q.service ? getService(q.pole, q.service) : undefined;
  const step = flow.indexOf(q.status);
  const phoneDigits = q.phone.replace(/[^\d]/g, "");
  const rows: [string, string | null][] = [
    ["Pôle", found?.pole.title ?? getPole(q.pole)?.title ?? q.pole],
    ["Type de projet", q.project_type],
    ["Localisation", q.location],
    ["Budget indicatif", q.budget],
    ["Délai souhaité", q.timeline],
    ["Contact préféré", contactLabels[q.preferred_contact ?? ""] ?? null],
  ];
  const contacts = [
    { key: "telephone", href: `tel:${q.phone.replace(/\s/g, "")}`, label: "Appeler", icon: <Phone size={18} /> },
    { key: "whatsapp", href: `https://wa.me/${phoneDigits}`, label: "WhatsApp", icon: <MessageCircle size={18} />, external: true },
    { key: "email", href: `mailto:${q.email}?subject=${encodeURIComponent(`Votre demande ${q.tracking_number}`)}`, label: "E-mail", icon: <Mail size={18} /> },
  ];

  return (
    <>
      <PageHeader
        back={{ href: "/admin/devis", label: "Demandes de devis" }}
        title={
          <span className="d-inline-flex align-items-center gap-3 flex-wrap">
            <span className="font-monospace">{q.tracking_number}</span> <QuoteBadge status={q.status} />
          </span>
        }
        subtitle={`Reçue le ${formatDateTime(q.created_at)} · mise à jour le ${formatDateTime(q.updated_at)}`}
      />

      <div className="card mb-4">
        <div className="card-body">
          <div className="step-track" aria-label="Avancement">
            {flow.map((s, i) => (
              <div key={s} className={`step ${step >= 0 && i < step ? "done" : ""} ${i === step ? "current" : ""}`} aria-current={i === step ? "step" : undefined}>
                <div className="bar" />
                <div className={`small mt-2 ${i === step ? "fw-semibold" : "text-body-secondary"}`}>{quoteStatusLabel(s)}</div>
              </div>
            ))}
          </div>
          {step < 0 ? (
            <p className="small text-body-secondary mt-3 mb-0">
              Statut actuel : <strong className="text-body">{quoteStatusLabel(q.status)}</strong>
            </p>
          ) : null}
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card mb-4">
            <div className="card-body">
              <div className="text-eyebrow mb-1">Projet</div>
              <div className="d-flex flex-wrap align-items-baseline gap-3 mb-3">
                <h2 className="h4 mb-0">{found?.service.title ?? "Prestation non précisée"}</h2>
                {found ? (
                  <Link href={`/expertises/${found.pole.slug}/${found.service.slug}`} target="_blank" className="small d-inline-flex align-items-center gap-1">
                    Voir la prestation <ExternalLink size={13} />
                  </Link>
                ) : null}
              </div>
              <dl className="row small mb-0">
                {rows.map(([k, v]) => (
                  <div key={k} className="col-sm-6 mb-3">
                    <dt className="text-body-secondary fw-normal">{k}</dt>
                    <dd className="mb-0 fw-semibold">{v || "—"}</dd>
                  </div>
                ))}
              </dl>
              <div className="text-eyebrow mt-2 mb-2">Description</div>
              <p className="mb-0" style={{ whiteSpace: "pre-wrap" }}>
                {q.description}
              </p>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="text-eyebrow mb-3">Pièces jointes ({files.length})</div>
              {files.length ? (
                <ul className="list-group list-group-flush">
                  {files.map((f) => (
                    <li key={f.id} className="list-group-item px-0 d-flex align-items-center gap-3">
                      <FileText size={20} className="text-primary flex-shrink-0" />
                      <span className="flex-grow-1 text-truncate">{f.file_name}</span>
                      <span className="small text-body-secondary">{Math.max(1, Math.round(f.size_bytes / 1024))} Ko</span>
                      {f.file_id ? (
                        <a href={`/api/attachments/${f.id}`} className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1">
                          <Download size={15} /> Télécharger
                        </a>
                      ) : (
                        <span className="badge text-bg-light border">Non transmis</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small text-body-secondary mb-0">Aucun fichier joint.</p>
              )}
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="card mb-4">
            <div className="card-body">
              <div className="text-eyebrow mb-2">Demandeur</div>
              <div className="h5 mb-0">{q.full_name}</div>
              {q.company ? <div className="small text-body-secondary">{q.company}</div> : null}
              <div className="row g-2 my-3">
                {contacts.map((c) => (
                  <div key={c.key} className="col-4">
                    <a
                      href={c.href}
                      target={c.external ? "_blank" : undefined}
                      rel={c.external ? "noopener noreferrer" : undefined}
                      className={`btn w-100 d-flex flex-column align-items-center gap-1 py-2 small ${c.key === q.preferred_contact ? "btn-primary" : "btn-outline-secondary"}`}
                    >
                      {c.icon}
                      {c.label}
                    </a>
                  </div>
                ))}
              </div>
              <div className="small">
                <div className="text-break">{q.email}</div>
                <div>{q.phone}</div>
                <div className="text-body-secondary mt-2">Consentement recueilli le {formatDateTime(q.consent_at)}</div>
              </div>
            </div>
          </div>

          {can(session.role, "quotes.manage") ? (
            <div className="card mb-4">
              <div className="card-body">
                <div className="text-eyebrow mb-3">Traitement</div>
                <QuoteUpdateForm id={q.id} status={q.status} internalNotes={q.internal_notes ?? ""} />
              </div>
            </div>
          ) : null}

          {history.length ? (
            <div className="card mb-4">
              <div className="card-body">
                <div className="text-eyebrow mb-3">Historique</div>
                <ul className="list-unstyled small mb-0">
                  {history.map((h, i) => (
                    <li key={i} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                      <span>{quoteStatusLabel(h.status)}</span>
                      <span className="text-body-secondary">{formatDateTime(h.created_at)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          {can(session.role, "quotes.delete") ? (
            <form action={deleteQuote}>
              <input type="hidden" name="id" value={q.id} />
              <ConfirmSubmit message="Supprimer définitivement cette demande et ses fichiers ?">Supprimer la demande</ConfirmSubmit>
            </form>
          ) : null}
        </div>
      </div>
    </>
  );
}
