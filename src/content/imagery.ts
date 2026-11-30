/**
 * Photographic imagery of the public site.
 *
 * Current photos are FREE STOCK ILLUSTRATIONS (CC0 / public domain, via
 * Openverse: StockSnap and rawpixel), never presented as ARCHI-DESIGN's own
 * projects: every photo carries a small « Illustration » tag and the portfolio
 * keeps its own (real or « Exemple ») visuals. Credits are listed on the
 * « Mentions légales » page. Replace them with the company's photos as soon
 * as possible (same file name in public/images/).
 *
 * `available: false` renders a designed placeholder instead.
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
  | "courtyard"
  | "product-paint"
  | "product-brushes"
  | "product-safety"
  | "product-tools"
  | "product-masonry"
  | "product-drill"
  | "product-ink"
  | "product-colors"
  | "course-architecture"
  | "course-painting"
  | "course-graphics"
  | "course-business";

type Credit = { creator: string | null; source: "StockSnap" | "rawpixel"; license: "CC0"; page: string };

type Entry = { alt: string; available: boolean; credit: Credit };

const ss = (creator: string, page: string): Credit => ({ creator, source: "StockSnap", license: "CC0", page });
const rp = (page: string): Credit => ({ creator: null, source: "rawpixel", license: "CC0", page });

export const imagery: Record<ImageKey, Entry> = {
  hero: { alt: "Maison contemporaine aux volumes blancs, terrasse et piscine", available: true, credit: rp("https://www.rawpixel.com/image/5907779") },
  "pole-architecture": { alt: "Façade contemporaine en brique sombre avec jardin minéral", available: true, credit: rp("https://www.rawpixel.com/image/6043060") },
  "pole-graphisme": { alt: "Imprimante grand format imprimant une bâche", available: true, credit: rp("https://www.rawpixel.com/image/6033229") },
  "pole-commerce": { alt: "Pinceaux de peintre posés sur un bac", available: true, credit: ss("Peter Belch", "https://stocksnap.io/photo/paintbrushes-painting-AVNL5CTD26") },
  "pole-formation": { alt: "Mains traçant un plan au feutre sur une table à dessin", available: true, credit: rp("https://www.rawpixel.com/image/5924485") },
  "pole-solutions": { alt: "Séjour lumineux et épuré avec canapé et plantes", available: true, credit: rp("https://www.rawpixel.com/image/5926843") },
  living: { alt: "Salon chaleureux avec fauteuils jaunes et plantes", available: true, credit: ss("Dan Gold", "https://stocksnap.io/photo/living-room-BI0P6D3WL9") },
  construction: { alt: "Conducteur de travaux vu de dos devant une maison en chantier", available: true, credit: ss("Michal Jarmoluk", "https://stocksnap.io/photo/construction-builder-A5Q1BUP3OF") },
  painting: { alt: "Outils de peinture préparés : rouleaux, pinceaux et ruban de masquage", available: true, credit: rp("https://www.rawpixel.com/image/6019459") },
  furniture: { alt: "Mains rabotant une pièce de bois", available: true, credit: rp("https://www.rawpixel.com/image/6021928") },
  calligraphy: { alt: "Main traçant une calligraphie au pinceau", available: true, credit: rp("https://www.rawpixel.com/image/6040571") },
  office: { alt: "Salle de réunion lumineuse aux grandes baies vitrées", available: true, credit: ss("Benjamin Child", "https://stocksnap.io/photo/office-work-FSU5SG0X4U") },
  kitchen: { alt: "Cuisine baignée de lumière, plan de travail clair", available: true, credit: ss("Jordan Sanchez", "https://stocksnap.io/photo/kitchen-stove-T79SNT9MGV") },
  plans: { alt: "Plan d’architecture, règle et feutre", available: true, credit: rp("https://www.rawpixel.com/image/5913068") },
  materials: { alt: "Planches de bois aux teintes chaudes", available: true, credit: ss("Matt Bango", "https://stocksnap.io/photo/wood-texture-BJWPE8ABOZ") },
  courtyard: { alt: "Salon d’extérieur ombragé sous une pergola", available: true, credit: ss("World Travel Adventures", "https://stocksnap.io/photo/furniture-patio-U9WC0VGYWB") },
  "product-paint": { alt: "Quatre pots de peinture ouverts vus de dessus", available: true, credit: ss("Sarah Pflug", "https://stocksnap.io/photo/paint-can-QLGZGI5CHV") },
  "product-brushes": { alt: "Rouleau, pinceaux et ruban de masquage", available: true, credit: rp("https://www.rawpixel.com/image/5904917") },
  "product-safety": { alt: "Casque, gants, lunettes et bouchons de protection", available: true, credit: ss("The World is a Stage", "https://stocksnap.io/photo/construction-tools-ZEYJ3YBEGP") },
  "product-tools": { alt: "Niveau à bulle et forets sur un établi", available: true, credit: ss("Leeroy", "https://stocksnap.io/photo/tools-level-0AD8F7B5B6") },
  "product-masonry": { alt: "Massette, burin et gants de maçon sur un plan de travail", available: true, credit: ss("The World is a Stage", "https://stocksnap.io/photo/construction-tools-EJZBX7UMTV") },
  "product-drill": { alt: "Perceuse en action sur une planche", available: true, credit: ss("Thijs van der Weide", "https://stocksnap.io/photo/craftsman-drill-L8IBQZYEAL") },
  "product-ink": { alt: "Encres colorées se diffusant dans l’eau", available: true, credit: ss("Bango Renders", "https://stocksnap.io/photo/color-ink-XZRMQHLJBC") },
  "product-colors": { alt: "Nuancier de couleurs déployé en éventail", available: true, credit: ss("Tim Sullivan", "https://stocksnap.io/photo/color-swatches-VYSZEM4UWE") },
  "course-architecture": { alt: "Mains sur un ordinateur portable affichant un plan, plans imprimés à côté", available: true, credit: ss("energepic.com", "https://stocksnap.io/photo/office-work-42H3JH8QI5") },
  "course-painting": { alt: "Peintre en salopette devant un mur rayé jaune", available: true, credit: ss("Michal Jarmoluk", "https://stocksnap.io/photo/guy-man-Q67DPDQSC1") },
  "course-graphics": { alt: "Graphiste retouchant une image sur un grand écran", available: true, credit: rp("https://www.rawpixel.com/image/5912545") },
  "course-business": { alt: "Équipe travaillant autour d’une table avec carnets et ordinateurs", available: true, credit: ss("Startup Stock Photos", "https://stocksnap.io/photo/team-meeting-VQXYE2ZEHC") },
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
  serigraphie: "product-ink",
  cachets: "product-colors",
  "dessin-art": "calligraphy",
  "peinture-decoration": "product-paint",
  "materiels-construction": "product-tools",
  "materiels-impression": "product-colors",
  "formation-architecture": "course-architecture",
  "formation-peinture": "course-painting",
  "formation-arts-graphiques": "course-graphics",
  "formation-entrepreneuriat": "course-business",
  "projet-cle-en-main": "hero",
  "amenagement-commercial": "office",
  "renovation-complete": "kitchen",
};

export function serviceImage(poleSlug: string, serviceSlug: string): ImageKey {
  return serviceImages[serviceSlug] ?? poleImage[poleSlug] ?? "living";
}

/**
 * Prompts kept for a later AI-generated replacement (Higgsfield, GPT Image
 * 2.6, high, 2K): see git history of this file for the full list.
 */
