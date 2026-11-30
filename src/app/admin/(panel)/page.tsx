import Link from "next/link";
import { ArrowRight, FileText, GraduationCap, Images, Inbox, Newspaper, Package, Plus, Quote, ShoppingCart, UserRoundPlus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { can, roleLabels } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { quoteStatuses } from "@/lib/status";
import { getPole } from "@/content/poles";
import { trainings as catalogue } from "@/content/trainings";
import { Chart } from "@/components/admin/charts";
import { EmptyState, EnrollmentBadge, formatGnfShort, Kpi, OrderBadge, PageHeader, QuoteBadge, quoteStatusColor } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Tableau de bord" };
export const instant = false; // session-bound back-office page

const weekFmt = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" });
const week = (iso: string) => weekFmt.format(new Date(`${iso}T00:00:00Z`));
const none = <T,>(v: T) => Promise.resolve(v);

function greeting(hour: number) {
  return hour < 5 ? "Bonsoir" : hour < 18 ? "Bonjour" : "Bonsoir";
}

export default async function DashboardPage() {
  const session = await requirePermission("dashboard.view");
  const quotes = can(session.role, "quotes.view");
  const messages = can(session.role, "messages.view");
  const content = can(session.role, "content.manage");
  const shop = can(session.role, "shop.manage");
  const training = can(session.role, "trainings.manage");

  const [statusCounts, perWeek, perPole, newMessages, recent, unread, published, ordersWeeks, pendingOrders, recentOrders, products, enrollWeeks, pendingEnroll, recentEnroll] =
    await Promise.all([
      quotes ? Promise.all(quoteStatuses.map((s) => repo.countQuotes(s.value))) : none(quoteStatuses.map(() => 0)),
      quotes ? repo.quotesPerWeek(12) : none([]),
      quotes ? repo.quotesPerPole() : none([]),
      messages ? repo.countMessages("nouveau") : none(0),
      quotes ? repo.listQuotes({ status: null, q: "", limit: 5 }).then((r) => r.rows) : none([]),
      messages ? repo.listMessages("nouveau").then((r) => r.slice(0, 4)) : none([]),
      content ? Promise.all([repo.countPublished("projects"), repo.countPublished("news_posts"), repo.countPublished("testimonials")]) : none([0, 0, 0]),
      shop ? repo.ordersPerWeek(12).catch(() => []) : none([]),
      shop ? repo.countOrders("en_attente").catch(() => 0) : none(0),
      shop ? repo.listOrders(null).then((r) => r.slice(0, 5)).catch(() => []) : none([]),
      shop ? repo.countProducts().catch(() => null) : none(null),
      training ? repo.enrollmentsPerWeek(12).catch(() => []) : none([]),
      training ? repo.countEnrollments("preinscrit").catch(() => 0) : none(0),
      training ? repo.listEnrollments(null).then((r) => r.slice(0, 5)).catch(() => []) : none([]),
    ]);
  const count = (v: string) => statusCounts[quoteStatuses.findIndex((s) => s.value === v)] ?? 0;
  const total = statusCounts.reduce((a, b) => a + b, 0);
  const quoteTrend = perWeek.map((w) => w.count);
  const delta = (arr: number[]) => (arr.at(-1) ?? 0) - (arr.at(-2) ?? 0);
  const firstName = session.fullName?.split(" ")[0];
  const hour = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hour12: false, timeZone: "Africa/Conakry" }).format(new Date()));

  return (
    <>
      <PageHeader
        title={`${greeting(hour)}${firstName ? `, ${firstName}` : ""}`}
        subtitle={`${roleLabels[session.role]} · voici ce qui se passe sur la plateforme.`}
        actions={
          <>
            {shop ? (
              <Link href="/admin/produits/nouveau" className="btn btn-ghost d-inline-flex align-items-center gap-2">
                <Plus size={16} /> Produit
              </Link>
            ) : null}
            {content ? (
              <Link href="/admin/realisations/nouveau" className="btn btn-sun d-inline-flex align-items-center gap-2">
                <Plus size={16} /> Réalisation
              </Link>
            ) : null}
          </>
        }
      />

      {/* ---------------------------------------------------------- KPIs */}
      <div className="row g-3 mb-4">
        {quotes ? (
          <div className="col-6 col-xl-3">
            <Kpi
              label="Nouvelles demandes de devis"
              value={count("nouveau")}
              hint={`${count("en_cours")} en cours · ${count("devis_envoye")} envoyés`}
              icon={<FileText size={18} />}
              href="/admin/devis?statut=nouveau"
              accent={count("nouveau") > 0}
              trend={quoteTrend}
              delta={delta(quoteTrend)}
            />
          </div>
        ) : null}
        {messages ? (
          <div className="col-6 col-xl-3">
            <Kpi label="Messages non lus" value={newMessages} icon={<Inbox size={18} />} href="/admin/messages" hint={newMessages ? "À traiter" : "Boîte à jour"} />
          </div>
        ) : null}
        {shop ? (
          <div className="col-6 col-xl-3">
            <Kpi
              label="Commandes à confirmer"
              value={pendingOrders}
              hint={`${formatGnfShort(ordersWeeks.reduce((n, w) => n + w.total, 0))} sur 12 semaines`}
              icon={<ShoppingCart size={18} />}
              href="/admin/commandes?statut=en_attente"
              trend={ordersWeeks.map((w) => w.count)}
              delta={delta(ordersWeeks.map((w) => w.count))}
            />
          </div>
        ) : null}
        {training ? (
          <div className="col-6 col-xl-3">
            <Kpi
              label="Préinscriptions à rappeler"
              value={pendingEnroll}
              icon={<UserRoundPlus size={18} />}
              href="/admin/inscriptions?statut=preinscrit"
              trend={enrollWeeks.map((w) => w.count)}
              delta={delta(enrollWeeks.map((w) => w.count))}
            />
          </div>
        ) : null}
      </div>

      {/* ---------------------------------------------------------- charts */}
      {quotes || shop || training ? (
        <div className="row g-4 mb-4">
          <div className="col-xl-8">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h2 className="card-title-sm">Activité</h2>
                    <div className="small text-muted-2">12 dernières semaines</div>
                  </div>
                  {quotes ? <span className="small text-muted-2">{total} demandes au total</span> : null}
                </div>
                <Chart
                  type="weekly"
                  name={quotes ? "Demandes de devis" : shop ? "Commandes" : "Préinscriptions"}
                  data={(quotes ? perWeek : shop ? ordersWeeks : enrollWeeks).map((w) => ({ label: week(w.week), value: w.count }))}
                  series={[
                    ...(quotes && shop ? [{ name: "Commandes", values: ordersWeeks.map((w) => w.count), color: "#e3a23b" }] : []),
                    ...((quotes || shop) && training ? [{ name: "Préinscriptions", values: enrollWeeks.map((w) => w.count), color: "#2d5f75" }] : []),
                  ]}
                />
              </div>
            </div>
          </div>
          <div className="col-xl-4">
            <div className="card h-100">
              <div className="card-body">
                <h2 className="card-title-sm">{quotes ? "Demandes par pôle" : "Catalogue"}</h2>
                {quotes ? (
                  perPole.length ? (
                    <Chart type="donut" name="Demandes" data={perPole.map((p) => ({ label: getPole(p.pole)?.shortTitle ?? p.pole, value: p.count }))} />
                  ) : (
                    <p className="small text-muted-2 mt-3">Aucune demande pour l’instant.</p>
                  )
                ) : products ? (
                  <div className="mt-3 d-grid gap-2">
                    <div className="d-flex justify-content-between">
                      <span className="text-muted-2">Produits en vente</span>
                      <strong>{products.published}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted-2">Stock faible</span>
                      <strong>{products.low}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted-2">En rupture</span>
                      <strong>{products.out}</strong>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- lists */}
      <div className="row g-4">
        {quotes ? (
          <div className="col-xl-6">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h2 className="card-title-sm">Dernières demandes de devis</h2>
                  <Link href="/admin/devis" className="small d-inline-flex align-items-center gap-1">
                    Tout voir <ArrowRight size={14} />
                  </Link>
                </div>
                {recent.length ? (
                  recent.map((q) => (
                    <Link key={q.id} href={`/admin/devis/${q.id}`} className="list-row text-decoration-none">
                      <span className="ad-avatar" style={{ background: "var(--ad-accent-soft)", color: "var(--ad-accent)" }}>
                        {q.full_name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="list-title d-block fw-semibold text-truncate">{q.full_name}</span>
                        <span className="d-block small text-muted-2 text-truncate">
                          {getPole(q.pole)?.shortTitle ?? q.pole} · {formatDateTime(q.created_at)}
                        </span>
                      </span>
                      <QuoteBadge status={q.status} />
                    </Link>
                  ))
                ) : (
                  <p className="small text-muted-2 mb-0">Les demandes envoyées depuis le site apparaîtront ici.</p>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {shop ? (
          <div className="col-xl-6">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h2 className="card-title-sm">Dernières commandes</h2>
                  <Link href="/admin/commandes" className="small d-inline-flex align-items-center gap-1">
                    Tout voir <ArrowRight size={14} />
                  </Link>
                </div>
                {recentOrders.length ? (
                  recentOrders.map((o) => (
                    <Link key={o.id} href={`/admin/commandes/${o.id}`} className="list-row text-decoration-none">
                      <span className="ad-avatar" style={{ background: "rgba(227,162,59,.16)", color: "#a86f12" }}>
                        <ShoppingCart size={14} />
                      </span>
                      <span className="flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="list-title d-block fw-semibold text-truncate">{o.full_name}</span>
                        <span className="d-block small text-muted-2 text-truncate">
                          <span className="font-monospace">{o.order_number}</span> · {o.total_gnf.toLocaleString("fr-FR")} GNF
                        </span>
                      </span>
                      <OrderBadge status={o.status} />
                    </Link>
                  ))
                ) : (
                  <p className="small text-muted-2 mb-0">
                    Aucune commande. {products && !products.published ? "Mettez des produits en vente pour remplacer le catalogue de démonstration." : ""}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {training ? (
          <div className="col-xl-6">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h2 className="card-title-sm">Dernières préinscriptions</h2>
                  <Link href="/admin/inscriptions" className="small d-inline-flex align-items-center gap-1">
                    Tout voir <ArrowRight size={14} />
                  </Link>
                </div>
                {recentEnroll.length ? (
                  recentEnroll.map((e) => (
                    <Link key={e.id} href={`/admin/inscriptions/${e.id}`} className="list-row text-decoration-none">
                      <span className="ad-avatar" style={{ background: "rgba(45,95,117,.14)", color: "#2d5f75" }}>
                        <GraduationCap size={14} />
                      </span>
                      <span className="flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="list-title d-block fw-semibold text-truncate">{e.full_name}</span>
                        <span className="d-block small text-muted-2 text-truncate">{e.training_title ?? catalogue.find((c) => c.slug === e.training_slug)?.title ?? e.training_slug}</span>
                      </span>
                      <EnrollmentBadge status={e.status} />
                    </Link>
                  ))
                ) : (
                  <p className="small text-muted-2 mb-0">Les préinscriptions envoyées depuis les pages formations apparaîtront ici.</p>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {messages ? (
          <div className="col-xl-6">
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h2 className="card-title-sm">Messages non lus</h2>
                  <Link href="/admin/messages" className="small d-inline-flex align-items-center gap-1">
                    Boîte <ArrowRight size={14} />
                  </Link>
                </div>
                {unread.length ? (
                  unread.map((m) => (
                    <Link key={m.id} href={`/admin/messages/${m.id}`} className="list-row text-decoration-none">
                      <span className="ad-avatar">{m.full_name.slice(0, 1).toUpperCase()}</span>
                      <span className="flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="list-title d-block fw-semibold text-truncate">{m.subject}</span>
                        <span className="d-block small text-muted-2 text-truncate">
                          {m.full_name} — {m.message}
                        </span>
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="small text-muted-2 mb-0">Boîte de réception à jour.</p>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {quotes ? (
          <div className="col-xl-6">
            <div className="card h-100">
              <div className="card-body">
                <h2 className="card-title-sm">Demandes par statut</h2>
                <Chart type="bars" name="Demandes" height={220} data={quoteStatuses.map((s) => ({ label: s.label, value: count(s.value), color: quoteStatusColor[s.value] }))} />
              </div>
            </div>
          </div>
        ) : null}

        {content ? (
          <div className="col-xl-6">
            <div className="card h-100">
              <div className="card-body">
                <h2 className="card-title-sm mb-3">Contenus publiés</h2>
                <div className="row g-2">
                  {[
                    { label: "Réalisations", n: published[0], href: "/admin/realisations", icon: <Images size={17} /> },
                    { label: "Articles", n: published[1], href: "/admin/actualites", icon: <Newspaper size={17} /> },
                    { label: "Témoignages", n: published[2], href: "/admin/temoignages", icon: <Quote size={17} /> },
                    ...(shop && products ? [{ label: "Produits", n: products.published, href: "/admin/produits", icon: <Package size={17} /> }] : []),
                  ].map((c) => (
                    <div key={c.label} className="col-6 col-md-3">
                      <Link href={c.href} className="d-block rounded-3 p-3 text-reset text-decoration-none h-100" style={{ background: "var(--ad-hover)" }}>
                        <span style={{ color: "var(--ad-accent)" }}>{c.icon}</span>
                        <div className="h4 mb-0 mt-1">{c.n}</div>
                        <div className="small text-muted-2">{c.label}</div>
                      </Link>
                    </div>
                  ))}
                </div>
                {published[0] === 0 ? <p className="small text-muted-2 mb-0 mt-3">Le site affiche des fiches « Exemple » tant qu’aucune réalisation n’est publiée.</p> : null}
              </div>
            </div>
          </div>
        ) : null}

        {!quotes && !messages && !content && !shop && !training ? (
          <div className="col-12">
            <EmptyState title="Bienvenue" text="Aucun module n’est associé à votre rôle pour le moment." />
          </div>
        ) : null}
      </div>
    </>
  );
}
