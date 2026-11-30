/**
 * Photographic imagery of the public site.
 *
 * These are ILLUSTRATIONS (AI-generated or stock), never presented as
 * ARCHI-DESIGN's completed projects: every photo carries a small
 * « Illustration » tag and the portfolio keeps its own (real or « Exemple »)
 * visuals. Replace them with the company's own photos as soon as available.
 *
 * `available: false` → the slot renders a designed placeholder.
 * Generation (Higgsfield, GPT Image 2.6, quality high, 2K): run the prompts
 * below, save each result as public/images/<key>.jpg, then set available: true.
 */

export type ImageKey =
  | "hero"
  | "pole-architecture"
  | "pole-graphisme"
  | "pole-commerce"
  | "pole-formation"
  | "pole-solutions"
  | "living"
  | "construction"
  | "painting"
  | "furniture"
  | "calligraphy"
  | "office"
  | "kitchen"
  | "plans"
  | "materials"
  | "courtyard";

const STYLE =
  "Photorealistic architectural photography, natural light, shot on a full-frame camera, 35mm lens, soft shadows, warm and livable atmosphere, West African contemporary design, Guinea, no text, no logos, no watermark";

export const imagery: Record<ImageKey, { alt: string; ratio: string; prompt: string; available: boolean }> = {
  hero: {
    alt: "Villa contemporaine aux volumes clairs, brise-soleil en bois et jardin tropical au soleil couchant",
    ratio: "16:9",
    prompt: `A contemporary two-storey villa in coastal Guinea at golden hour, lime-washed white walls, deep roof overhangs, wooden brise-soleil, terracotta laterite stone base, lush tropical garden with palms and bougainvillea, warm sky, calm and inviting. ${STYLE}`,
    available: false,
  },
  "pole-architecture": {
    alt: "Façade d’un bâtiment résidentiel contemporain avec protections solaires et végétation",
    ratio: "4:5",
    prompt: `Close view of a modern residential building facade with vertical wooden sun shades, cross-ventilated openings, plants on balconies, bright tropical daylight. ${STYLE}`,
    available: false,
  },
  "pole-graphisme": {
    alt: "Atelier d’impression lumineux : imprimante grand format, écrans de sérigraphie et affiches colorées",
    ratio: "4:5",
    prompt: `A bright, tidy print and screen-printing workshop, large-format printer, silkscreen frames, colorful posters and fabric drying on racks, daylight from high windows, no people. ${STYLE}`,
    available: false,
  },
  "pole-commerce": {
    alt: "Magasin de peintures et matériaux bien rangé, pots de peinture et outillage",
    ratio: "4:5",
    prompt: `A clean, well-organized paint and building materials store, shelves of paint cans in a soft color gradient, brushes and rollers, tools neatly displayed, warm light, no people, no brand names. ${STYLE}`,
    available: false,
  },
  "pole-formation": {
    alt: "Salle de formation avec plans d’architecture, maquette et ordinateurs portables",
    ratio: "4:5",
    prompt: `A daylight training studio: large table with architectural plans, a white scale model, laptops showing 3D CAD drawings, hands of anonymous students pointing at a plan (no faces). ${STYLE}`,
    available: false,
  },
  "pole-solutions": {
    alt: "Salon chaleureux aménagé : mobilier en bois, textiles naturels et plantes",
    ratio: "4:5",
    prompt: `A finished warm living room interior, custom wooden furniture, linen sofa, woven textiles inspired by West African patterns, terracotta and sand tones, indoor plants, afternoon sun. ${STYLE}`,
    available: false,
  },
  living: {
    alt: "Grand séjour lumineux ouvert sur une terrasse ombragée",
    ratio: "3:2",
    prompt: `A spacious open-plan living room opening onto a shaded terrace, high ceilings, ceiling fans, polished concrete floor, wooden furniture, sheer curtains moving in the breeze, tropical garden view. ${STYLE}`,
    available: false,
  },
  construction: {
    alt: "Chantier d’un bâtiment en béton, échafaudages, ouvriers vus de dos avec casques",
    ratio: "3:2",
    prompt: `A well-organized construction site of a two-storey concrete building, scaffolding, workers seen from behind wearing helmets and safety vests, clear sky. ${STYLE}`,
    available: false,
  },
  painting: {
    alt: "Rouleau de peinture appliquant une teinte chaude sur un mur, nuancier posé à côté",
    ratio: "3:2",
    prompt: `Close-up of a paint roller applying a warm sand color on a smooth wall, color swatch fan and paint tray nearby, masking tape, soft daylight, hands only. ${STYLE}`,
    available: false,
  },
  furniture: {
    alt: "Atelier de menuiserie : meuble sur mesure en bois clair et détails d’assemblage",
    ratio: "3:2",
    prompt: `A carpentry workshop with a custom light-wood cabinet being finished, joinery details, wood shavings, tools on a workbench, warm light. ${STYLE}`,
    available: false,
  },
  calligraphy: {
    alt: "Œuvre calligraphique à l’encre sur papier, pinceau et encrier",
    ratio: "3:2",
    prompt: `An elegant ink calligraphy artwork on textured paper, a brush and an ink pot on a wooden desk, soft side light, artistic still life. ${STYLE}`,
    available: false,
  },
  office: {
    alt: "Accueil de bureaux contemporains avec banque d’accueil en bois",
    ratio: "3:2",
    prompt: `A contemporary office reception with a custom wooden reception desk, acoustic panels, plants, framed graphic artworks, bright and welcoming, no people. ${STYLE}`,
    available: false,
  },
  kitchen: {
    alt: "Cuisine moderne aux façades bois et plan de travail clair",
    ratio: "3:2",
    prompt: `A modern kitchen with wooden cabinet fronts, light stone worktop, open shelves with ceramics, window to a tropical garden, morning light. ${STYLE}`,
    available: false,
  },
  plans: {
    alt: "Plans d’architecture, maquette blanche et outils de dessin sur une table",
    ratio: "3:2",
    prompt: `Architectural plans spread on a large table, a white architectural scale model, pencils, scale ruler, coffee cup, top-down three-quarter view, daylight. ${STYLE}`,
    available: false,
  },
  materials: {
    alt: "Échantillons de matériaux : pierre latéritique, bois, enduits et textiles",
    ratio: "4:5",
    prompt: `A curated material board: laterite stone sample, light wood, lime plaster swatches in sand and terracotta tones, linen fabric, arranged on a table, soft daylight. ${STYLE}`,
    available: false,
  },
  courtyard: {
    alt: "Patio ombragé avec végétation et jeux de lumière",
    ratio: "16:9",
    prompt: `A shaded inner courtyard of a contemporary house, dappled light through a pergola, plants, a wooden bench, terracotta tiles, calm evening atmosphere. ${STYLE}`,
    available: false,
  },
};

export function imageSrc(key: ImageKey) {
  return `/images/${key}.jpg`;
}

/** Photo used for each pôle. */
export const poleImage: Record<string, ImageKey> = {
  "architecture-btp-design": "pole-architecture",
  "services-arts-graphiques": "pole-graphisme",
  "commerce-general": "pole-commerce",
  formation: "pole-formation",
  "solutions-integrees": "pole-solutions",
};

/** Photo used for each service page (falls back to the pôle photo). */
const serviceImages: Record<string, ImageKey> = {
  "conception-architecturale": "plans",
  "btp-construction": "construction",
  "architecture-interieure-design": "living",
  "peinture-batiment": "painting",
  "conception-mobilier": "furniture",
  "impression-numerique": "pole-graphisme",
  calligraphie: "calligraphy",
  serigraphie: "pole-graphisme",
  cachets: "pole-graphisme",
  "dessin-art": "calligraphy",
  "peinture-decoration": "painting",
  "materiels-construction": "pole-commerce",
  "materiels-impression": "pole-commerce",
  "formation-architecture": "pole-formation",
  "formation-peinture": "painting",
  "formation-arts-graphiques": "calligraphy",
  "formation-entrepreneuriat": "office",
  "projet-cle-en-main": "hero",
  "amenagement-commercial": "office",
  "renovation-complete": "kitchen",
};

export function serviceImage(poleSlug: string, serviceSlug: string): ImageKey {
  return serviceImages[serviceSlug] ?? poleImage[poleSlug] ?? "living";
}
