import Link from "next/link";
import { ArrowUpRight, ExternalLink, Newspaper, Images, Quote } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { can, roleLabels } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { quoteStatuses } from "@/lib/status";
import { getPole } from "@/content/poles";
import { AdminHeader, EmptyState, Panel, Pipeline, QuoteStatusBadge, Stat } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Tableau de bord" };
export const instant = false; // session-bound back-office page

export default async function DashboardPage() {
  const session = await requirePermission("dashboard.view");
  const quotes = can(session.role, "quotes.view");
  const messages = can(session.role, "messages.view");
  const content = can(session.role, "content.manage");

  const [statusCounts, newMessages, projects, news, testimonials, recent, recentMessages] = await Promise.all([
    quotes ? Promise.all(quoteStatuses.map((s) => repo.countQuotes(s.value))) : quoteStatuses.map(() => 0),
    messages ? repo.countMessages("nouveau") : 0,
    content ? repo.countPublished("projects") : 0,
    content ? repo.countPublished("news_posts") : 0,
    content ? repo.countPublished("testimonials") : 0,
    quotes ? repo.listQuotes({ status: null, q: "", limit: 6 }).then((r) => r.rows) : [],
    messages ? repo.listMessages("nouveau").then((r) => r.slice(0, 3)) : [],
  ]);
  const count = (v: string) => statusCounts[quoteStatuses.findIndex((s) => s.value === v)] ?? 0;
  const newQuotes = count("nouveau");

  return (
    <>
      <AdminHeader
        title={`Bonjour${session.fullName ? `, ${session.fullName.split(" ")[0]}` : ""}.`}
        description={`Connecté en tant que ${roleLabels[session.role]}.`}
        action={
          <Link href="/" target="_blank" className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
            Voir le site <ExternalLink aria-hidden className="size-4" />
          </Link>
        }
      />

      {quotes || messages ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {quotes ? (
            <>
              <Stat
                label="Nouvelles demandes"
                value={newQuotes}
                href="/admin/devis?statut=nouveau"
                hint={newQuotes ? "À qualifier et attribuer" : "Rien en attente"}
                emphasis={newQuotes > 0}
              />
              <Stat label="En cours d’étude" value={count("en_cours")} href="/admin/devis?statut=en_cours" />
              <Stat label="Devis envoyés" value={count("devis_envoye")} href="/admin/devis?statut=devis_envoye" hint="En attente de réponse client" />
            </>
          ) : null}
          {messages ? (
            <Stat label="Messages non lus" value={newMessages} href="/admin/messages" emphasis={!quotes && newMessages > 0} hint={newMessages ? "À traiter" : "Boîte à jour"} />
          ) : null}
        </div>
      ) : null}

      {quotes ? (
        <Panel title="Suivi des demandes" className="mt-6">
          <Pipeline items={quoteStatuses.map((s) => ({ value: s.value, label: s.label, count: count(s.value) }))} />
        </Panel>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          {quotes ? (
            <Panel title="Dernières demandes">
              {recent.length ? (
                <ul className="-mx-2 divide-y divide-charbon/5">
                  {recent.map((q) => (
                    <li key={q.id}>
                      <Link
                        href={`/admin/devis/${q.id}`}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-2 py-3 text-sm transition-colors hover:bg-ivoire sm:grid-cols-[8.5rem_minmax(0,1fr)_auto_auto]"
                      >
                        <span className="order-3 font-mono text-xs text-encre sm:order-none">{q.tracking_number}</span>
                        <span className="min-w-0 truncate">
                          <span className="font-semibold">{q.full_name}</span>
                          <span className="text-encre"> · {getPole(q.pole)?.shortTitle ?? q.pole}</span>
                        </span>
                        <span className="justify-self-end">
                          <QuoteStatusBadge status={q.status} />
                        </span>
                        <span className="hidden text-xs text-encre sm:block">{formatDateTime(q.created_at)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-encre">Aucune demande pour le moment. Elles apparaîtront ici dès le premier envoi du formulaire de devis.</p>
              )}
              <Link href="/admin/devis" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:text-terracotta-deep">
                Toutes les demandes <ArrowUpRight aria-hidden className="size-4" />
              </Link>
            </Panel>
          ) : null}

          {messages && recentMessages.length ? (
            <Panel title="Messages non lus">
              <ul className="divide-y divide-charbon/5">
                {recentMessages.map((m) => (
                  <li key={m.id} className="py-3 text-sm">
                    <Link href="/admin/messages" className="block hover:text-terracotta-deep">
                      <span className="font-semibold">{m.subject}</span>
                      <span className="block truncate text-encre">
                        {m.full_name} — {m.message}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          {!quotes && !messages && !content ? (
            <EmptyState
              title="Bienvenue"
              text="Les modules de votre rôle (boutique, formations) seront disponibles au niveau 2 de la plateforme."
            />
          ) : null}
        </div>

        {content ? (
          <aside className="space-y-6">
            <Panel title="Contenus publiés">
              <dl className="grid grid-cols-3 gap-4 text-center">
                {[
                  ["Réalisations", projects, "/admin/realisations"],
                  ["Articles", news, "/admin/actualites"],
                  ["Témoignages", testimonials, "/admin/temoignages"],
                ].map(([label, n, href]) => (
                  <Link key={label as string} href={href as string} className="flex flex-col-reverse py-2 hover:text-terracotta-deep">
                    <dt className="mt-1 text-xs text-encre">{label}</dt>
                    <dd className="font-display text-3xl">{n}</dd>
                  </Link>
                ))}
              </dl>
              {projects === 0 ? (
                <p className="mt-4 border-t border-charbon/10 pt-4 text-xs leading-relaxed text-encre">
                  Le site affiche des fiches « Exemple » tant qu’aucune réalisation n’est publiée.
                </p>
              ) : null}
            </Panel>
            <Panel title="Actions rapides">
              <ul className="space-y-1 text-sm">
                {[
                  { href: "/admin/realisations/nouveau", label: "Nouvelle réalisation", icon: <Images className="size-4" /> },
                  { href: "/admin/actualites/nouveau", label: "Nouvel article", icon: <Newspaper className="size-4" /> },
                  { href: "/admin/temoignages/nouveau", label: "Nouveau témoignage", icon: <Quote className="size-4" /> },
                ].map((a) => (
                  <li key={a.href}>
                    <Link href={a.href} className="flex items-center gap-3 px-2 py-2 font-semibold transition-colors hover:bg-ivoire hover:text-terracotta-deep">
                      <span className="text-terracotta">{a.icon}</span>
                      {a.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </aside>
        ) : null}
      </div>
    </>
  );
}
