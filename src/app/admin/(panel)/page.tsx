import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { can, roleLabels } from "@/lib/auth/permissions";
import { getServerClient } from "@/lib/supabase/server";
import { getPole } from "@/content/poles";
import { AdminHeader, Panel, QuoteStatusBadge, Stat } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Tableau de bord" };

async function count(sb: Awaited<ReturnType<typeof getServerClient>>, table: string, filter?: [string, string | boolean]) {
  let q = sb.from(table).select("*", { count: "exact", head: true });
  if (filter) q = q.eq(filter[0], filter[1]);
  const { count: n } = await q;
  return n ?? 0;
}

export default async function DashboardPage() {
  const session = await requirePermission("dashboard.view");
  const sb = await getServerClient();
  const quotes = can(session.role, "quotes.view");
  const messages = can(session.role, "messages.view");
  const content = can(session.role, "content.manage");

  const [newQuotes, inProgress, sentQuotes, newMessages, projects, news, testimonials, recent] = await Promise.all([
    quotes ? count(sb, "quote_requests", ["status", "nouveau"]) : 0,
    quotes ? count(sb, "quote_requests", ["status", "en_cours"]) : 0,
    quotes ? count(sb, "quote_requests", ["status", "devis_envoye"]) : 0,
    messages ? count(sb, "contact_messages", ["status", "nouveau"]) : 0,
    content ? count(sb, "projects", ["published", true]) : 0,
    content ? count(sb, "news_posts", ["published", true]) : 0,
    content ? count(sb, "testimonials", ["published", true]) : 0,
    quotes
      ? sb
          .from("quote_requests")
          .select("id, tracking_number, full_name, pole, status, created_at")
          .order("created_at", { ascending: false })
          .limit(6)
          .then((r) => r.data ?? [])
      : Promise.resolve([]),
  ]);

  return (
    <>
      <AdminHeader
        title={`Bonjour${session.fullName ? `, ${session.fullName.split(" ")[0]}` : ""}.`}
        description={`Connecté en tant que ${roleLabels[session.role]}.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quotes ? (
          <>
            <Stat label="Nouvelles demandes" value={newQuotes} href="/admin/devis?statut=nouveau" />
            <Stat label="Demandes en cours" value={inProgress} href="/admin/devis?statut=en_cours" />
            <Stat label="Devis envoyés" value={sentQuotes} href="/admin/devis?statut=devis_envoye" />
          </>
        ) : null}
        {messages ? <Stat label="Messages non lus" value={newMessages} href="/admin/messages" /> : null}
        {content ? (
          <>
            <Stat label="Réalisations publiées" value={projects} href="/admin/realisations" />
            <Stat label="Articles publiés" value={news} href="/admin/actualites" />
            <Stat label="Témoignages publiés" value={testimonials} href="/admin/temoignages" />
          </>
        ) : null}
      </div>

      {quotes ? (
        <Panel title="Dernières demandes" className="mt-8">
          {recent.length ? (
            <ul className="divide-y divide-charbon/5">
              {recent.map((q) => (
                <li key={q.id as string}>
                  <Link href={`/admin/devis/${q.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm hover:text-terracotta-deep">
                    <span className="font-mono text-xs">{q.tracking_number as string}</span>
                    <span className="font-semibold">{q.full_name as string}</span>
                    <span className="text-encre">{getPole(q.pole as string)?.shortTitle ?? (q.pole as string)}</span>
                    <span className="ml-auto flex items-center gap-3">
                      <QuoteStatusBadge status={q.status as string} />
                      <span className="text-xs text-encre">{formatDateTime(q.created_at as string)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-encre">Aucune demande pour le moment.</p>
          )}
        </Panel>
      ) : null}

      {!quotes && !messages && !content ? (
        <Panel className="mt-8">
          <p className="text-sm text-charbon-soft">
            Les modules de votre rôle (boutique, formations) seront disponibles au niveau 2 de la plateforme.
          </p>
        </Panel>
      ) : null}
    </>
  );
}
