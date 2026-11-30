import type { IllustrationKey, ProjectCategory } from "./poles";

/**
 * Réalisations.
 *
 * ⚠️  Les entrées ci-dessous sont des EXEMPLES DE DÉMONSTRATION (`demo: true`).
 * Elles illustrent la mise en page d'une étude de cas et sont affichées avec
 * un badge « Exemple ». Elles ne décrivent aucun projet réel et ne sont
 * utilisées que si aucune réalisation n'est publiée dans le back-office.
 */

export const projectCategories: { value: ProjectCategory; label: string }[] = [
  { value: "architecture", label: "Architecture" },
  { value: "construction", label: "Construction" },
  { value: "design-interieur", label: "Design intérieur" },
  { value: "peinture", label: "Peinture" },
  { value: "mobilier", label: "Mobilier" },
  { value: "impression", label: "Impression" },
  { value: "graphisme", label: "Graphisme" },
  { value: "calligraphie", label: "Calligraphie" },
  { value: "dessin-art", label: "Dessin d’art" },
];

export function categoryLabel(value: string) {
  return projectCategories.find((c) => c.value === value)?.label ?? value;
}

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string | null;
  year: number | null;
  summary: string;
  description: string;
  steps: { title: string; text: string }[];
  result: string | null;
  coverUrl: string | null;
  gallery: { url: string; alt: string }[];
  beforeUrl: string | null;
  afterUrl: string | null;
  illustration: IllustrationKey;
  demo: boolean;
};

const demoNote =
  "Cette fiche est un exemple de présentation : elle sera remplacée par une réalisation réelle d’ARCHI-DESIGN GUINÉE.";

export const demoProjects: Project[] = [
  {
    slug: "exemple-villa-bioclimatique",
    title: "Villa bioclimatique — étude type",
    category: "architecture",
    location: null,
    year: null,
    summary:
      "Comment une maison familiale peut tirer parti de l’orientation, de l’ombre et de la ventilation traversante.",
    description: `${demoNote}\n\nUne étude de cas présente ici le programme, le terrain, les intentions architecturales et les réponses apportées au climat : débords de toiture, brise-soleil, patio ventilé, matériaux.`,
    steps: [
      { title: "Programme", text: "Besoins de la famille, terrain et budget." },
      { title: "Esquisse", text: "Implantation et orientation des volumes." },
      { title: "Plans et 3D", text: "Plans cotés et vues pour valider l’ensemble." },
      { title: "Réalisation", text: "Suivi du chantier jusqu’à la livraison." },
    ],
    result: null,
    coverUrl: null,
    gallery: [],
    beforeUrl: null,
    afterUrl: null,
    illustration: "axonometric",
    demo: true,
  },
  {
    slug: "exemple-renovation-facade",
    title: "Rénovation de façade — étude type",
    category: "peinture",
    location: null,
    year: null,
    summary:
      "Diagnostic, traitement des supports et mise en couleur d’une façade exposée au climat tropical.",
    description: `${demoNote}\n\nLa fiche présentera l’état initial, le diagnostic, le système de peinture retenu, et un comparateur avant / après.`,
    steps: [
      { title: "Diagnostic", text: "Humidité, fissures, état des anciennes couches." },
      { title: "Préparation", text: "Traitement, rebouchage, sous-couche." },
      { title: "Mise en couleur", text: "Choix des teintes et application." },
    ],
    result: null,
    coverUrl: null,
    gallery: [],
    beforeUrl: null,
    afterUrl: null,
    illustration: "facade",
    demo: true,
  },
  {
    slug: "exemple-bureaux-amenagement",
    title: "Aménagement de bureaux — étude type",
    category: "design-interieur",
    location: null,
    year: null,
    summary:
      "Accueil, postes de travail et salle de réunion repensés pour l’image et le confort d’une équipe.",
    description: `${demoNote}\n\nLa fiche montrera le plan d’aménagement, la planche d’ambiance, le mobilier sur mesure et le résultat final.`,
    steps: [
      { title: "Diagnostic", text: "Usages, effectifs, contraintes techniques." },
      { title: "Concept", text: "Plan d’aménagement et ambiance." },
      { title: "Réalisation", text: "Travaux, mobilier et signalétique." },
    ],
    result: null,
    coverUrl: null,
    gallery: [],
    beforeUrl: null,
    afterUrl: null,
    illustration: "interior",
    demo: true,
  },
  {
    slug: "exemple-mobilier-accueil",
    title: "Banque d’accueil sur mesure — étude type",
    category: "mobilier",
    location: null,
    year: null,
    summary: "Dessin, choix des matériaux et fabrication d’une pièce de mobilier professionnelle.",
    description: `${demoNote}\n\nLa fiche détaillera le dessin, les matériaux, la fabrication et la pose.`,
    steps: [
      { title: "Relevé", text: "Dimensions et usages." },
      { title: "Dessin", text: "Plans et vues 3D." },
      { title: "Fabrication", text: "Réalisation et pose." },
    ],
    result: null,
    coverUrl: null,
    gallery: [],
    beforeUrl: null,
    afterUrl: null,
    illustration: "furniture",
    demo: true,
  },
  {
    slug: "exemple-campagne-impression",
    title: "Supports d’événement — étude type",
    category: "impression",
    location: null,
    year: null,
    summary: "Bâches, affiches, flyers et textiles sérigraphiés pour un même événement.",
    description: `${demoNote}\n\nLa fiche présentera la déclinaison des supports, le contrôle des fichiers et la production.`,
    steps: [
      { title: "Brief", text: "Supports, formats et quantités." },
      { title: "Fichiers", text: "Vérification technique et bon à tirer." },
      { title: "Production", text: "Impression, sérigraphie et façonnage." },
    ],
    result: null,
    coverUrl: null,
    gallery: [],
    beforeUrl: null,
    afterUrl: null,
    illustration: "print",
    demo: true,
  },
  {
    slug: "exemple-calligraphie-murale",
    title: "Calligraphie murale — étude type",
    category: "calligraphie",
    location: null,
    year: null,
    summary: "Une œuvre calligraphiée pour habiller le mur principal d’un espace d’accueil.",
    description: `${demoNote}\n\nLa fiche montrera l’esquisse, le tracé et l’œuvre en situation.`,
    steps: [
      { title: "Échange", text: "Texte, style et dimensions." },
      { title: "Esquisse", text: "Composition validée." },
      { title: "Réalisation", text: "Tracé sur site." },
    ],
    result: null,
    coverUrl: null,
    gallery: [],
    beforeUrl: null,
    afterUrl: null,
    illustration: "calligraphy",
    demo: true,
  },
];
