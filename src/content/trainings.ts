import type { ImageKey } from "./imagery";

/**
 * Catalogue des formations (pôle 04).
 *
 * Programmes : modules listés dans le cahier des charges, décrits de façon
 * factuelle (ce que couvre le module). Durées, tarifs, niveaux, format,
 * dates et conditions d'admission ne sont PAS connus : `null` = « communiqué
 * à la préinscription ». Ne rien inventer (pas de notes, d'avis ni de
 * nombre d'apprenants). Les formations publiées depuis le back-office
 * remplacent ce catalogue.
 */

export type TrainingModule = { title: string; description?: string };

export type Training = {
  slug: string;
  title: string;
  /** thematic label on cards */
  theme: string;
  summary: string;
  description: string;
  image: ImageKey | null;
  imageUrl: string | null;
  outcomes: string[];
  modules: TrainingModule[];
  requirements: string[];
  audience: string;
  /** TODO_CONFIRM */
  level: string | null;
  /** TODO_CONFIRM — présentiel, en ligne, mixte */
  format: string | null;
  /** TODO_CONFIRM */
  duration: string | null;
  /** TODO_CONFIRM — GNF */
  priceGnf: number | null;
  /** TODO_CONFIRM */
  admission: string | null;
  serviceRef: string;
  /** id in the database when the training comes from the back-office */
  id: string | null;
};

export type TrainingSession = {
  id: string;
  trainingSlug: string;
  startsOn: string;
  endsOn: string | null;
  seats: number | null;
  seatsLeft: number | null;
  location: string | null;
  schedule: string | null;
};

const base = { imageUrl: null, level: null, format: null, duration: null, priceGnf: null, admission: null, id: null };

export const trainings: Training[] = [
  {
    ...base,
    slug: "architecture",
    title: "Architecture et outils numériques",
    theme: "Architecture",
    summary: "Du dessin architectural à la maquette numérique et au rendu photoréaliste.",
    description:
      "Un parcours pour apprendre à lire, dessiner et modéliser un projet d’architecture, puis à le présenter. On part du dessin et de la lecture de plans, on passe au dessin assisté par ordinateur, à la modélisation 3D et au BIM, jusqu’au rendu d’images réalistes.",
    image: "course-architecture",
    outcomes: [
      "Lire et comprendre un dossier de plans",
      "Dessiner plans, coupes et façades selon les conventions",
      "Produire des plans propres sur AutoCAD",
      "Modéliser un bâtiment en 3D avec SketchUp",
      "Découvrir la maquette numérique BIM avec Revit",
      "Présenter un projet avec des rendus réalistes",
    ],
    modules: [
      { title: "Dessin architectural", description: "Traits, échelles, cotation et conventions graphiques du dessin de bâtiment." },
      { title: "Lecture de plans", description: "Plans de masse, plans de niveaux, coupes, façades et détails : savoir les lire et les relier." },
      { title: "AutoCAD", description: "Dessin 2D assisté par ordinateur : calques, blocs, cotation, mise en page et impression." },
      { title: "SketchUp", description: "Modélisation 3D rapide d’un bâtiment et de ses aménagements intérieurs." },
      { title: "Revit / BIM", description: "Principes de la maquette numérique et premiers pas sur Revit." },
      { title: "Modélisation 3D", description: "Volumes, matériaux et organisation d’une maquette complète." },
      { title: "Rendu photoréaliste", description: "Lumière, matières et cadrages pour présenter un projet en images." },
    ],
    requirements: ["Savoir utiliser un ordinateur", "Aucune connaissance en architecture n’est exigée au départ"],
    audience: "Étudiants, dessinateurs, techniciens du bâtiment et professionnels en reconversion.",
    serviceRef: "formation/formation-architecture",
  },
  {
    ...base,
    slug: "peinture",
    title: "Peinture bâtiment et décorative",
    theme: "Peinture",
    summary: "Préparation des surfaces, application, finitions et techniques décoratives.",
    description:
      "Un parcours pratique pour apprendre le métier de peintre : bien préparer un support, choisir ses produits et ses outils, appliquer proprement puis aller plus loin avec les effets décoratifs.",
    image: "course-painting",
    outcomes: [
      "Diagnostiquer et préparer un support avant peinture",
      "Choisir la peinture et les outils adaptés à chaque surface",
      "Appliquer au rouleau et au pinceau avec un rendu régulier",
      "Réaliser des finitions nettes (angles, rechampis, raccords)",
      "Maîtriser des techniques décoratives",
    ],
    modules: [
      { title: "Peinture bâtiment", description: "Produits, outils, organisation d’un chantier de peinture intérieure et extérieure." },
      { title: "Préparation des surfaces", description: "Nettoyage, rebouchage, enduits, ponçage et sous-couches." },
      { title: "Techniques décoratives", description: "Effets de matière, patines et décors muraux." },
      { title: "Finitions", description: "Rechampis, raccords, protection et contrôle de la qualité du rendu." },
    ],
    requirements: ["Aucun prérequis : débutants bienvenus", "Tenue de travail pour les séances pratiques"],
    audience: "Peintres débutants ou confirmés, artisans et jeunes souhaitant apprendre le métier.",
    serviceRef: "formation/formation-peinture",
  },
  {
    ...base,
    slug: "arts-graphiques",
    title: "Arts graphiques",
    theme: "Arts graphiques",
    summary: "Graphisme, sérigraphie, calligraphie, impression numérique et dessin artistique.",
    description:
      "Un parcours créatif qui réunit les métiers de l’image : composer un visuel, préparer un fichier pour l’impression, imprimer en sérigraphie ou en numérique, et développer son geste en calligraphie et en dessin.",
    image: "course-graphics",
    outcomes: [
      "Composer un visuel clair : typographie, couleurs, mise en page",
      "Préparer un fichier pour l’impression",
      "Comprendre les étapes de la sérigraphie",
      "S’initier à la calligraphie",
      "Développer sa pratique du dessin",
    ],
    modules: [
      { title: "Graphisme", description: "Bases de la composition, de la typographie et de l’identité visuelle." },
      { title: "Sérigraphie", description: "Écrans, encres, calage et impression sur textile et papier." },
      { title: "Calligraphie", description: "Outils, gestes et compositions calligraphiques." },
      { title: "Impression numérique", description: "Formats, résolutions, couleurs et supports d’impression." },
      { title: "Dessin artistique", description: "Observation, croquis, proportions et techniques graphiques." },
    ],
    requirements: ["Aucun prérequis", "Un ordinateur est utile pour le module graphisme"],
    audience: "Créatifs, jeunes talents et professionnels de la communication visuelle.",
    serviceRef: "formation/formation-arts-graphiques",
  },
  {
    ...base,
    slug: "entrepreneuriat",
    title: "Entrepreneuriat créatif",
    theme: "Entrepreneuriat",
    summary: "Créer et développer son activité : offre, gestion de projets et commercialisation.",
    description:
      "Pour les artisans, techniciens et créatifs qui veulent transformer leur savoir-faire en activité : structurer une offre, gérer ses projets et trouver ses clients.",
    image: "course-business",
    outcomes: [
      "Formuler une offre claire à partir de son savoir-faire",
      "Organiser et suivre ses projets",
      "Fixer ses prix et établir un devis",
      "Présenter et vendre son activité",
    ],
    modules: [
      { title: "Création d’activité", description: "De l’idée à l’offre : clients visés, services, organisation." },
      { title: "Gestion de projets", description: "Planifier, budgéter et suivre un projet jusqu’à sa livraison." },
      { title: "Commercialisation", description: "Prix, devis, présentation de son travail et relation client." },
      { title: "Entrepreneuriat créatif", description: "Spécificités des métiers créatifs et artisanaux." },
    ],
    requirements: ["Avoir un savoir-faire ou un projet d’activité"],
    audience: "Artisans, techniciens et créatifs porteurs d’un projet d’activité.",
    serviceRef: "formation/formation-entrepreneuriat",
  },
];

export const ENROLLMENT_STATUS = {
  preinscrit: "Préinscrit",
  inscrit: "Inscrit",
  en_cours: "En formation",
  termine: "Terminé",
  annule: "Annulé",
} as const;

export const SESSION_STATUS = {
  planifiee: "Planifiée",
  ouverte: "Inscriptions ouvertes",
  complete: "Complète",
  terminee: "Terminée",
  annulee: "Annulée",
} as const;
