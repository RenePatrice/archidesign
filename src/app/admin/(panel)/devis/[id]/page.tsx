import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { getServerClient } from "@/lib/supabase/server";
import { deleteQuote } from "@/lib/actions/admin";
import { getService, getPole } from "@/content/poles";
import { quoteStatusLabel } from "@/lib/status";
import { AdminHeader, Panel, QuoteStatusBadge } from "@/components/admin/ui";
import { QuoteUpdateForm } from "@/components/admin/quote-update-form";
import { AttachmentLink } from "@/components/admin/attachment-link";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Demande de devis" };

export default async function DevisDetailPage({ params }: PageProps<"/admin/devis/[id]">) {
  const session = await requirePermission("quotes.view");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const sb = await getServerClient();
  const [{ data: q }, { data: files }, { data: history }] = await Promise.all([
    sb.from("quote_requests").select("*").eq("id", id).maybeSingle(),
    sb.from("quote_attachments").select("id, path, file_name, size_bytes, mime_type").eq("quote_id", id).order("created_at"),
    sb.from("quote_status_history").select("status, created_at").eq("quote_id", id).order("created_at", { ascending: false }),
  ]);
  if (!q) notFound();

  const found = q.service ? getService(q.pole, q.service) : undefined;
  const poleTitle = found?.pole.title ?? getPole(q.pole)?.title ?? q.pole;

  const rows: [string, string | null][] = [
    ["Pôle", poleTitle],
    ["Prestation", found?.service.title ?? null],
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
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Panel title="Projet">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-bold uppercase tracking-[0.12em] text-encre">{k}</dt>
                  <dd className="mt-1 text-sm">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-8 text-xs font-bold uppercase tracking-[0.12em] text-encre">Description</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{q.description}</p>
          </Panel>

          <Panel title={`Pièces jointes (${files?.length ?? 0})`}>
            {files?.length ? (
              <ul className="divide-y divide-charbon/5">
                {files.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                    <span className="min-w-0 truncate">{f.file_name}</span>
                    <span className="flex shrink-0 items-center gap-4">
                      <span className="text-xs text-encre">{Math.round(f.size_bytes / 1024)} Ko</span>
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
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href={`mailto:${q.email}?subject=${encodeURIComponent(`Votre demande ${q.tracking_number}`)}`} className="underline underline-offset-4">
                  {q.email}
                </a>
              </li>
              <li>
                <a href={`tel:${String(q.phone).replace(/\s/g, "")}`} className="underline underline-offset-4">
                  {q.phone}
                </a>
              </li>
              <li className="text-encre">Contact préféré : {q.preferred_contact ?? "—"}</li>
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
