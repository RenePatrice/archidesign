import { CheckCircle2, CircleAlert, CircleDashed } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { appRoles, can, roleLabels, staffRoles, type Permission } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";
import { isLocalMode } from "@/lib/mode";
import { site } from "@/content/site";
import { trainings } from "@/content/trainings";
import { PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Paramètres" };
export const instant = false; // session-bound back-office page

type Check = { label: string; ok: boolean | null; detail: string };

function Row({ c }: { c: Check }) {
  const Icon = c.ok === true ? CheckCircle2 : c.ok === false ? CircleAlert : CircleDashed;
  const color = c.ok === true ? "var(--bs-success)" : c.ok === false ? "var(--bs-warning)" : "var(--ad-muted)";
  return (
    <div className="list-row">
      <Icon size={18} style={{ color, flexShrink: 0 }} />
      <div className="flex-grow-1" style={{ minWidth: 0 }}>
        <div className="fw-semibold small">{c.label}</div>
        <div className="small text-muted-2">{c.detail}</div>
      </div>
    </div>
  );
}

const permissionLabels: [Permission, string][] = [
  ["quotes.view", "Devis"],
  ["messages.view", "Messages"],
  ["shop.manage", "Boutique"],
  ["trainings.manage", "Formations"],
  ["content.manage", "Contenus"],
  ["audit.view", "Journal / paramètres"],
  ["users.manage", "Utilisateurs"],
];

export default async function SettingsPage() {
  await requirePermission("audit.view");
  const [products, published] = await Promise.all([repo.countProducts().catch(() => null), repo.publishedTrainings().catch(() => [])]);

  const platform: Check[] = [
    { label: "Base de données", ok: true, detail: isLocalMode ? "PostgreSQL embarqué (PGlite) — développement local uniquement." : "PostgreSQL via DATABASE_URL." },
    { label: "Secret applicatif (APP_SECRET)", ok: Boolean(process.env.APP_SECRET) || isLocalMode, detail: process.env.APP_SECRET ? "Configuré." : "À définir en production (liens d’envoi de fichiers signés)." },
    {
      label: "E-mails de notification",
      ok: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
      detail: process.env.RESEND_API_KEY ? `Expéditeur : ${process.env.EMAIL_FROM ?? "—"} · destinataires : ${process.env.NOTIFY_EMAILS || "aucun"}` : "Non configurés : RESEND_API_KEY, EMAIL_FROM, NOTIFY_EMAILS.",
    },
    { label: "Licence Highcharts", ok: null, detail: "Licence commerciale à acquérir avant la mise en ligne (graphiques du tableau de bord)." },
    {
      label: "Commandes de démonstration",
      ok: null,
      detail: isLocalMode || process.env.SHOP_DEMO_ORDERS === "1" ? "Autorisées (mode local)." : "Refusées : seuls les produits réels peuvent être commandés.",
    },
  ];

  const content: Check[] = [
    { label: "Adresse", ok: site.contact.addressConfirmed, detail: site.contact.address },
    { label: "Téléphone", ok: Boolean(site.contact.phone), detail: site.contact.phone ?? "À renseigner dans src/content/site.ts" },
    { label: "WhatsApp", ok: Boolean(site.contact.whatsapp), detail: site.contact.whatsapp ?? "À renseigner (bouton WhatsApp masqué)" },
    { label: "E-mail de contact", ok: Boolean(site.contact.email), detail: site.contact.email ?? "À renseigner" },
    { label: "Horaires", ok: Boolean(site.contact.hours), detail: site.contact.hours ? site.contact.hours.map((h) => `${h.days} ${h.hours}`).join(" · ") : "À renseigner" },
    { label: "Chiffres clés vérifiés", ok: site.keyFigures.length > 0, detail: site.keyFigures.length ? `${site.keyFigures.length} chiffre(s)` : "Aucun — section masquée sur le site" },
    { label: "Équipe", ok: site.team.length > 0, detail: site.team.length ? `${site.team.length} membre(s)` : "Non renseignée — le site présente les métiers" },
    {
      label: "Catalogue boutique",
      ok: products ? products.published > 0 : null,
      detail: products?.published ? `${products.published} produit(s) en vente` : "Catalogue de démonstration affiché",
    },
    {
      label: "Formations",
      ok: published.length > 0,
      detail: published.length ? `${published.length} formation(s) publiée(s)` : `Catalogue de base affiché (${trainings.length} parcours, durées et tarifs « à confirmer »)`,
    },
  ];

  return (
    <>
      <PageHeader title="Paramètres" subtitle="État de la configuration et des informations à compléter avant la mise en ligne." />
      <div className="row g-4">
        <div className="col-xl-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="card-title-sm mb-2">Plateforme</h2>
              {platform.map((c) => (
                <Row key={c.label} c={c} />
              ))}
            </div>
          </div>
        </div>
        <div className="col-xl-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="card-title-sm mb-1">Contenu du site</h2>
              <p className="small text-muted-2 mb-2">Les informations de l’entreprise se modifient dans src/content/site.ts (rien n’est inventé : une valeur vide masque l’élément).</p>
              {content.map((c) => (
                <Row key={c.label} c={c} />
              ))}
            </div>
          </div>
        </div>
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Rôles et droits</h2>
              <div className="table-responsive">
                <table className="table align-middle mb-0 small">
                  <thead>
                    <tr className="text-muted-2">
                      <th className="fw-semibold">Rôle</th>
                      {permissionLabels.map(([, l]) => (
                        <th key={l} className="fw-semibold text-center">
                          {l}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {appRoles
                      .filter((r) => staffRoles.includes(r))
                      .map((r) => (
                        <tr key={r}>
                          <td className="fw-semibold">{roleLabels[r]}</td>
                          {permissionLabels.map(([p]) => (
                            <td key={p} className="text-center">
                              {can(r, p) ? <Pill variant="success">Oui</Pill> : <span className="text-muted-2">—</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
