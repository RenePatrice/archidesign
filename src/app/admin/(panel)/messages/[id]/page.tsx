import { notFound } from "next/navigation";
import { z } from "zod";
import { Mail, Phone } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { updateMessageStatus } from "@/lib/actions/admin";
import { messageStatuses } from "@/lib/status";
import { MessageBadge, PageHeader } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Message" };
export const instant = false; // session-bound back-office page

export default async function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  const session = await requirePermission("messages.view");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const m = await repo.getMessage(id);
  if (!m) notFound();

  return (
    <>
      <PageHeader
        back={{ href: "/admin/messages", label: "Messages" }}
        title={m.subject}
        subtitle={`Reçu le ${formatDateTime(m.created_at)}`}
        actions={<MessageBadge status={m.status} />}
      />
      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card">
            <div className="card-body">
              <p className="mb-0 fs-6" style={{ whiteSpace: "pre-wrap" }}>
                {m.message}
              </p>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card mb-4">
            <div className="card-body">
              <div className="text-eyebrow mb-2">Expéditeur</div>
              <div className="h5 mb-3">{m.full_name}</div>
              <div className="d-grid gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2">
                  <Mail size={18} /> Répondre par e-mail
                </a>
                {m.phone ? (
                  <a href={`tel:${m.phone.replace(/\s/g, "")}`} className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2">
                    <Phone size={18} /> {m.phone}
                  </a>
                ) : null}
              </div>
              <div className="small text-body-secondary text-break mt-3">{m.email}</div>
            </div>
          </div>
          {can(session.role, "messages.manage") ? (
            <div className="card">
              <div className="card-body">
                <div className="text-eyebrow mb-3">Classer</div>
                <div className="d-flex flex-wrap gap-2">
                  {messageStatuses
                    .filter((s) => s.value !== m.status)
                    .map((s) => (
                      <form key={s.value} action={updateMessageStatus}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="status" value={s.value} />
                        <button className="btn btn-sm btn-outline-primary">{s.label}</button>
                      </form>
                    ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
