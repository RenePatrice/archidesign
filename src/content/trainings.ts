/**
 * Catalogue des formations (pôle 04). Les durées, prix, dates et conditions
 * d'admission ne sont pas connus : `null` = « à confirmer » et le site invite
 * à se préinscrire pour être informé. Ne rien inventer.
 */

export type Training = {
  slug: string;
  title: string;
  summary: string;
  modules: string[];
  audience: string;
  /** TODO_CONFIRM */
  duration: string | null;
  /** TODO_CONFIRM */
  price: string | null;
  /** TODO_CONFIRM */
  admission: string | null;
  serviceRef: string;
};

export const trainings: Training[] = [
  {
    slug: "architecture",
    title: "Architecture et outils numériques",
    summary: "Du dessin architectural à la maquette numérique et au rendu photoréaliste.",
    modules: [
      "Dessin architectural",
      "Lecture de plans",
      "AutoCAD",
      "SketchUp",
      "Revit / BIM",
      "Modélisation 3D",
      "Rendu photoréaliste",
    ],
    audience: "Étudiants, dessinateurs, techniciens du bâtiment et professionnels en reconversion.",
    duration: null,
    price: null,
    admission: null,
    serviceRef: "formation/formation-architecture",
  },
  {
    slug: "peinture",
    title: "Peinture bâtiment et décorative",
    summary: "Préparation des surfaces, application, finitions et techniques décoratives.",
    modules: ["Peinture bâtiment", "Techniques décoratives", "Préparation des surfaces", "Finitions"],
    audience: "Peintres débutants ou confirmés, artisans et jeunes souhaitant apprendre le métier.",
    duration: null,
    price: null,
    admission: null,
    serviceRef: "formation/formation-peinture",
  },
  {
    slug: "arts-graphiques",
    title: "Arts graphiques",
    summary: "Graphisme, sérigraphie, calligraphie, impression numérique et dessin artistique.",
    modules: ["Graphisme", "Sérigraphie", "Calligraphie", "Impression numérique", "Dessin artistique"],
    audience: "Créatifs, jeunes talents et professionnels de la communication visuelle.",
    duration: null,
    price: null,
    admission: null,
    serviceRef: "formation/formation-arts-graphiques",
  },
  {
    slug: "entrepreneuriat",
    title: "Entrepreneuriat créatif",
    summary: "Créer et développer son activité : offre, gestion de projets et commercialisation.",
    modules: ["Création d’activité", "Gestion de projets", "Commercialisation", "Entrepreneuriat créatif"],
    audience: "Artisans, techniciens et créatifs porteurs d’un projet d’activité.",
    duration: null,
    price: null,
    admission: null,
    serviceRef: "formation/formation-entrepreneuriat",
  },
];
