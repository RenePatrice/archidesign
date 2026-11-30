/**
 * Informations institutionnelles d'ARCHI-DESIGN GUINÉE SARL.
 *
 * ⚠️  Toutes les valeurs marquées `TODO_CONFIRM` doivent être confirmées par
 * l'entreprise avant la mise en ligne. Le cahier des charges exige des
 * « chiffres clés vérifiés » et des « témoignages authentiques » : rien n'est
 * inventé ici. Une valeur `null` masque l'élément correspondant sur le site.
 */

export const site = {
  name: "ARCHI-DESIGN GUINÉE",
  legalName: "ARCHI-DESIGN GUINÉE SARL",
  shortName: "ARCHI-DESIGN",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  signature:
    "L’architecture de vos ambitions. Le design de vos idées. La réalisation de vos projets.",
  positioning: "De l’idée à la réalisation, nous donnons forme à vos ambitions.",
  description:
    "Architecture, BTP, design intérieur, arts graphiques, formation et commerce général en Guinée. Un interlocuteur unique, de la conception à la livraison.",
  vision:
    "Être un acteur majeur de la transformation des espaces et de la créativité en Afrique de l’Ouest, en proposant des solutions intégrées qui associent architecture, design, innovation, savoir-faire local et développement durable.",
  mission:
    "Concevoir, transformer et valoriser les espaces et les environnements professionnels et résidentiels grâce à des solutions architecturales, décoratives, graphiques et techniques accessibles, innovantes et adaptées aux besoins de nos clients.",

  // --- Coordonnées : À CONFIRMER -----------------------------------------
  contact: {
    /** TODO_CONFIRM — adresse postale complète */
    address: "Conakry, République de Guinée",
    addressConfirmed: false,
    /** TODO_CONFIRM — format international, ex. "+224 6XX XX XX XX" */
    phone: null as string | null,
    /** TODO_CONFIRM — numéro WhatsApp Business au format international sans espaces, ex. "2246XXXXXXXX" */
    whatsapp: null as string | null,
    /** TODO_CONFIRM */
    email: null as string | null,
    /** TODO_CONFIRM */
    hours: null as { days: string; hours: string }[] | null,
    /** TODO_CONFIRM — coordonnées GPS pour la carte (OpenStreetMap) */
    geo: null as { lat: number; lng: number } | null,
  },

  /** TODO_CONFIRM — liens officiels ; laisser vide pour masquer */
  socials: [] as { label: string; href: string }[],

  /**
   * Chiffres clés VÉRIFIÉS uniquement (cahier des charges §5).
   * Exemple : { value: "120", label: "projets livrés" }. Vide = section masquée.
   */
  keyFigures: [] as { value: string; label: string }[],

  /** TODO_CONFIRM — historique de l'entreprise (date de création, étapes). `null` = section masquée. */
  history: null as string | null,

  /** TODO_CONFIRM — membres de l'équipe (avec leur accord). Vide = on présente les métiers. */
  team: [] as { name: string; role: string; photoUrl?: string }[],

  values: [
    {
      title: "Excellence technique",
      text: "Des études rigoureuses, des chantiers suivis et des finitions maîtrisées.",
    },
    {
      title: "Identité guinéenne",
      text: "Un design contemporain enraciné dans les cultures et savoir-faire guinéens et africains.",
    },
    {
      title: "Solutions intégrées",
      text: "Plusieurs métiers coordonnés par un seul interlocuteur, de la conception à la livraison.",
    },
    {
      title: "Durabilité",
      text: "Bioclimatisme, ventilation naturelle, protection solaire et matériaux locaux.",
    },
  ],
} as const;

export const nav = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/expertises", label: "Nos expertises" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/boutique", label: "Boutique" },
  { href: "/formations", label: "Formations" },
  { href: "/actualites", label: "Actualités" },
  { href: "/contact", label: "Contact" },
] as const;

export function whatsappLink(message?: string) {
  const n = site.contact.whatsapp;
  if (!n) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${n}${text}`;
}
