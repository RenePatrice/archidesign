import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getServerClient } from "@/lib/supabase/server";
import { updateMessageStatus } from "@/lib/actions/admin";
import { messageStatuses } from "@/lib/status";
import { AdminHeader, ConfigNotice, Panel, Pill } from "@/components/admin/ui";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requirePermission("messages.view");
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && messageStatuses.some((s) => s.value === sp.statut) ? sp.statut : null;

  const sb = await getServerClient();
  let query = sb.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  query = statut ? query.eq("status", statut) : query.neq("status", "archive");
  const { data, error } = await query;

  return (
    <>
      <AdminHeader title="Messages" description="Messages reçus via le formulaire de contact." />
      <nav aria-label="Filtrer par statut" className="mb-6 flex flex-wrap gap-2">
        {[{ value: null, label: "Actifs" }, ...messageStatuses].map((s) => (
          <Link
            key={s.value ?? "all"}
            href={s.value ? `/admin/messages?statut=${s.value}` : "/admin/messages"}
            aria-current={statut === s.value ? "page" : undefined}
            className={cn(
              "border px-3 py-1.5 text-xs font-semibold",
              statut === s.value ? "border-charbon bg-charbon text-ivoire" : "border-charbon/15 bg-blanc hover:border-charbon",
            )}
          >
            {s.label}
          </Link>
        ))}
      </nav>
      {error ? (
        <ConfigNotice />
      ) : data?.length ? (
        <ul className="space-y-4">
          {data.map((m) => (
            <li key={m.id}>
              <Panel>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">{m.subject}</p>
                    <p className="mt-1 text-sm text-encre">
                      {m.full_name} ·{" "}
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="underline underline-offset-4">
                        {m.email}
                      </a>
                      {m.phone ? ` · ${m.phone}` : ""} · {formatDateTime(m.created_at)}
                    </p>
                  </div>
                  <form action={updateMessageStatus} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={m.id} />
                    {m.status === "nouveau" ? <Pill tone="terracotta">Nouveau</Pill> : null}
                    <label htmlFor={`s-${m.id}`} className="sr-only">
                      Statut
                    </label>
                    <select id={`s-${m.id}`} name="status" defaultValue={m.status} className="border border-charbon/15 bg-blanc px-2 py-1.5 text-xs">
                      {messageStatuses.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button className="bg-charbon px-3 py-1.5 text-xs font-semibold text-ivoire">OK</button>
                  </form>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
              </Panel>
            </li>
          ))}
        </ul>
      ) : (
        <Panel>
          <p className="text-sm text-encre">Aucun message.</p>
        </Panel>
      )}
    </>
  );
}
