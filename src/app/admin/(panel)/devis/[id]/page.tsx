import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { deleteQuote } from "@/lib/actions/admin";
import { getService, getPole } from "@/content/poles";
import { quoteStatusLabel } from "@/lib/status";
import { AdminHeader, Panel, QuoteStatusBadge } from "@/components/admin/ui";
import { QuoteUpdateForm } from "@/components/admin/quote-update-form";
import { AttachmentLink } from "@/components/admin/attachment-link";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { cn, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";

export const metadata = { title: "Demande de devis" };

const contactLabels: Record<string, string> = { telephone: "Téléphone", whatsapp: "WhatsApp", email: "E-mail" };
const contactKey = (label: string) => ({ Appeler: "telephone", WhatsApp: "whatsapp", "E-mail": "email" })[label];
export const instant = false; // session-bound back-office page

export default async function DevisDetailPage({ params }: PageProps<"/admin/devis/[id]">) {
  const session = await requirePermission("quotes.view");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [q, files, history] = await Promise.all([repo.getQuote(id), repo.listAttachments(id), repo.listHistory(id)]);
  if (!q) notFound();

  const found = q.service ? getService(q.pole, q.service) : undefined;
  const poleTitle = found?.pole.title ?? getPole(q.pole)?.title ?? q.pole;

  const flow = ["nouveau", "en_cours", "devis_envoye", "accepte"];
  const step = flow.indexOf(q.status);
  const phoneDigits = String(q.phone).replace(/[^\d]/g, "");
  const rows: [string, string | null][] = [
    ["Pôle", poleTitle],
    ["Type de projet", q.project_type],
    ["Localisation", q.location],
    ["Budget indicatif", q.budget],
    ["Délai souhaité", q.timeline],
  ];

  return (
    <>
      <AdminHeader
        back={{ href: "/admin/devis", label: "Demandes de devis" }}
        title={q.tracking_number}
        description={`Reçue le ${formatDateTime(q.created_at)} · mise à jour le ${formatDateTime(q.updated_at)}`}
        action={<QuoteStatusBadge status={q.status} />}
      />
      <Panel className="mb-6">
        <ol className="grid gap-3 sm:grid-cols-4" aria-label="Avancement de la demande">
          {flow.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>
              <span className={cn("block h-1.5 rounded-full", step >= 0 && i <= step ? "bg-terracotta" : "bg-ivoire-deep")} />
              <span className={cn("mt-2 block text-xs font-bold uppercase tracking-[0.12em]", i === step ? "text-charbon" : "text-encre/70")}>
                {quoteStatusLabel(s)}
              </span>
            </li>
          ))}
        </ol>
        {step < 0 ? (
          <p className="mt-4 text-sm text-encre">
            Statut actuel : <strong className="text-charbon">{quoteStatusLabel(q.status)}</strong>
          </p>
        ) : null}
      </Panel>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Panel title="Projet">
            {found ? (
              <p className="mb-6 text-sm">
                <span className="font-display text-2xl">{found.service.title}</span>
                <Link
                  href={`/expertises/${found.pole.slug}/${found.service.slug}`}
                  target="_blank"
                  className="ml-3 inline-flex items-center gap-1 text-xs font-semibold text-encre hover:text-terracotta-deep"
                >
                  Voir la prestation <ExternalLink aria-hidden className="size-3" />
                </Link>
              </p>
            ) : null}
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-bold uppercase tracking-[0.12em] text-encre">{k}</dt>
                  <dd className="mt-1 text-sm">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-8 font-sans text-xs font-bold uppercase tracking-[0.12em] text-encre">Description</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{q.description}</p>
          </Panel>

          <Panel title={`Pièces jointes (${files?.length ?? 0})`}>
            {files?.length ? (
              <ul className="divide-y divide-charbon/5">
                {files.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                    <span className="min-w-0 truncate">{f.file_name}</span>
                    <span className="flex shrink-0 items-center gap-4">
                      <span className="text-xs text-encre">{Math.max(1, Math.round(f.size_bytes / 1024))} Ko</span>
                      <AttachmentLink path={f.path} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-encre">Aucun fichier joint.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Demandeur">
            <p className="font-semibold">{q.full_name}</p>
            {q.company ? <p className="text-sm text-encre">{q.company}</p> : null}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { href: `tel:${String(q.phone).replace(/\s/g, "")}`, label: "Appeler", icon: <Phone className="size-4" /> },
                { href: `https://wa.me/${phoneDigits}`, label: "WhatsApp", icon: <MessageCircle className="size-4" />, external: true },
                {
                  href: `mailto:${q.email}?subject=${encodeURIComponent(`Votre demande ${q.tracking_number}`)}`,
                  label: "E-mail",
                  icon: <Mail className="size-4" />,
                },
              ].map((a) => (
                <a
                  key={a.label}
                  href={a.href}
                  target={a.external ? "_blank" : undefined}
                  rel={a.external ? "noopener noreferrer" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 border px-2 py-3 text-xs font-semibold transition-colors",
                    contactKey(a.label) === q.preferred_contact
                      ? "border-terracotta bg-terracotta text-ivoire hover:bg-terracotta-deep"
                      : "border-charbon/15 hover:border-charbon",
                  )}
                >
                  {a.icon}
                  {a.label}
                </a>
              ))}
            </div>
            <ul className="mt-4 space-y-1 text-sm">
              <li className="break-all">{q.email}</li>
              <li>{q.phone}</li>
              <li className="text-encre">Contact préféré : {contactLabels[q.preferred_contact ?? ""] ?? "—"}</li>
              <li className="text-xs text-encre">Consentement recueilli le {formatDateTime(q.consent_at)}</li>
            </ul>
          </Panel>

          {can(session.role, "quotes.manage") ? (
            <Panel title="Traitement">
              <QuoteUpdateForm id={q.id} status={q.status} internalNotes={q.internal_notes ?? ""} />
            </Panel>
          ) : null}

          {history?.length ? (
            <Panel title="Historique">
              <ol className="space-y-2 text-sm">
                {history.map((h, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span>{quoteStatusLabel(h.status)}</span>
                    <span className="text-xs text-encre">{formatDateTime(h.created_at)}</span>
                  </li>
                ))}
              </ol>
            </Panel>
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
