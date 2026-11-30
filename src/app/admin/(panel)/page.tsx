import Link from "next/link";
import { ArrowRight, FileText, Images, Inbox, Newspaper, Plus, Quote, Send, Timer } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { can, roleLabels } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { quoteStatuses } from "@/lib/status";
import { getPole } from "@/content/poles";
import { Chart } from "@/components/admin/charts";
import { EmptyState, Kpi, PageHeader, QuoteBadge, quoteStatusColor } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Tableau de bord" };
export const instant = false; // session-bound back-office page

const weekFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" });

export default async function DashboardPage() {
  const session = await requirePermission("dashboard.view");
  const quotes = can(session.role, "quotes.view");
  const messages = can(session.role, "messages.view");
  const content = can(session.role, "content.manage");

  const [statusCounts, perWeek, perPole, newMessages, recent, unread, published] = await Promise.all([
    quotes ? Promise.all(quoteStatuses.map((s) => repo.countQuotes(s.value))) : quoteStatuses.map(() => 0),
    quotes ? repo.quotesPerWeek(12) : [],
    quotes ? repo.quotesPerPole() : [],
    messages ? repo.countMessages("nouveau") : 0,
    quotes ? repo.listQuotes({ status: null, q: "", limit: 6 }).then((r) => r.rows) : [],
    messages ? repo.listMessages("nouveau").then((r) => r.slice(0, 4)) : [],
    content
      ? Promise.all([repo.countPublished("projects"), repo.countPublished("news_posts"), repo.countPublished("testimonials")])
      : [0, 0, 0],
  ]);
  const count = (v: string) => statusCounts[quoteStatuses.findIndex((s) => s.value === v)] ?? 0;
  const total = statusCounts.reduce((a, b) => a + b, 0);
  const firstName = session.fullName?.split(" ")[0];

  return (
    <>
      <PageHeader
        title={`Bonjour${firstName ? `, ${firstName}` : ""} 👋`}
        subtitle={`${roleLabels[session.role]} · voici l’activité de la plateforme.`}
        actions={
          content ? (
            <Link href="/admin/realisations/nouveau" className="btn btn-sun d-inline-flex align-items-center gap-2">
              <Plus size={18} /> Nouvelle réalisation
            </Link>
          ) : undefined
        }
      />

      {quotes || messages ? (
        <div className="row g-3 mb-4">
          {quotes ? (
            <>
              <div className="col-6 col-xl-3">
                <Kpi
                  label="Nouvelles demandes"
                  value={count("nouveau")}
                  hint={count("nouveau") ? "À qualifier" : "Rien en attente"}
                  icon={<FileText size={20} />}
                  href="/admin/devis?statut=nouveau"
                  accent={count("nouveau") > 0}
                />
              </div>
              <div className="col-6 col-xl-3">
                <Kpi label="En cours d’étude" value={count("en_cours")} icon={<Timer size={20} />} href="/admin/devis?statut=en_cours" />
              </div>
              <div className="col-6 col-xl-3">
                <Kpi label="Devis envoyés" value={count("devis_envoye")} hint="En attente du client" icon={<Send size={20} />} href="/admin/devis?statut=devis_envoye" />
              </div>
            </>
          ) : null}
          {messages ? (
            <div className="col-6 col-xl-3">
              <Kpi label="Messages non lus" value={newMessages} icon={<Inbox size={20} />} href="/admin/messages" accent={!quotes && newMessages > 0} />
            </div>
          ) : null}
        </div>
      ) : null}

      {quotes ? (
        <div className="row g-4 mb-4">
          <div className="col-xl-8">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div className="text-eyebrow">Demandes de devis</div>
                    <div className="h5 mb-0">12 dernières semaines</div>
                  </div>
                  <span className="badge text-bg-light border">{total} au total</span>
                </div>
                <Chart type="weekly" data={perWeek.map((w) => ({ label: weekFmt.format(new Date(`${w.week}T00:00:00Z`)), value: w.count }))} />
              </div>
            </div>
          </div>
          <div className="col-xl-4">
            <div className="card h-100">
              <div className="card-body">
                <div className="text-eyebrow">Répartition</div>
                <div className="h5 mb-2">Par pôle</div>
                {perPole.length ? (
                  <Chart type="donut" data={perPole.map((p) => ({ label: getPole(p.pole)?.shortTitle ?? p.pole, value: p.count }))} />
                ) : (
                  <p className="small text-body-secondary mt-4">Aucune demande pour l’instant.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="row g-4">
        {quotes ? (
          <div className="col-xl-8">
            <div className="card mb-4">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="h5 mb-0">Dernières demandes</div>
                  <Link href="/admin/devis" className="small text-decoration-none d-inline-flex align-items-center gap-1">
                    Toutes <ArrowRight size={14} />
                  </Link>
                </div>
                {recent.length ? (
                  <div className="list-group list-group-flush">
                    {recent.map((q) => (
                      <Link key={q.id} href={`/admin/devis/${q.id}`} className="list-group-item list-group-item-action px-0 d-flex align-items-center gap-3">
                        <span
                          className="rounded-circle d-grid flex-shrink-0 fw-semibold small"
                          style={{ width: 38, height: 38, placeItems: "center", background: "var(--bs-primary-bg-subtle)", color: "var(--bs-primary)" }}
                        >
                          {q.full_name.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="flex-grow-1 min-w-0" style={{ minWidth: 0 }}>
                          <span className="d-block fw-semibold text-truncate">{q.full_name}</span>
                          <span className="d-block small text-body-secondary text-truncate">
                            {getPole(q.pole)?.shortTitle ?? q.pole} · <span className="font-monospace">{q.tracking_number}</span>
                          </span>
                        </span>
                        <span className="text-end flex-shrink-0">
                          <QuoteBadge status={q.status} />
                          <span className="d-none d-sm-block small text-body-secondary mt-1">{formatDateTime(q.created_at)}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="small text-body-secondary mb-0">Les demandes envoyées depuis le site apparaîtront ici.</p>
                )}
              </div>
            </div>
            <div className="card">
              <div className="card-body">
                <div className="text-eyebrow">Suivi</div>
                <div className="h5 mb-2">Demandes par statut</div>
                <Chart type="bars" data={quoteStatuses.map((s) => ({ label: s.label, value: count(s.value), color: quoteStatusColor[s.value] }))} />
              </div>
            </div>
          </div>
        ) : null}

        <div className={quotes ? "col-xl-4" : "col-12"}>
          {messages ? (
            <div className="card mb-4">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="h5 mb-0">Messages non lus</div>
                  <Link href="/admin/messages" className="small text-decoration-none">
                    Boîte
                  </Link>
                </div>
                {unread.length ? (
                  <div className="list-group list-group-flush">
                    {unread.map((m) => (
                      <Link key={m.id} href={`/admin/messages/${m.id}`} className="list-group-item list-group-item-action px-0">
                        <div className="fw-semibold text-truncate">{m.subject}</div>
                        <div className="small text-body-secondary text-truncate">
                          {m.full_name} — {m.message}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="small text-body-secondary mb-0">Boîte de réception à jour.</p>
                )}
              </div>
            </div>
          ) : null}

          {content ? (
            <div className="card">
              <div className="card-body">
                <div className="h5 mb-3">Contenus publiés</div>
                <div className="row text-center g-2 mb-3">
                  {[
                    { label: "Réalisations", n: published[0], href: "/admin/realisations", icon: <Images size={18} /> },
                    { label: "Articles", n: published[1], href: "/admin/actualites", icon: <Newspaper size={18} /> },
                    { label: "Témoignages", n: published[2], href: "/admin/temoignages", icon: <Quote size={18} /> },
                  ].map((c) => (
                    <div key={c.label} className="col-4">
                      <Link href={c.href} className="d-block rounded-3 border p-2 text-reset text-decoration-none h-100">
                        <span className="text-primary">{c.icon}</span>
                        <div className="h4 mb-0">{c.n}</div>
                        <div className="small text-body-secondary">{c.label}</div>
                      </Link>
                    </div>
                  ))}
                </div>
                {published[0] === 0 ? (
                  <p className="small text-body-secondary mb-0">Le site affiche des fiches « Exemple » tant qu’aucune réalisation n’est publiée.</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {!quotes && !messages && !content ? (
            <EmptyState title="Bienvenue" text="Les modules de votre rôle (boutique, formations) arriveront au niveau 2 de la plateforme." />
          ) : null}
        </div>
      </div>
    </>
  );
}
