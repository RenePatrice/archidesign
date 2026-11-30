import { imagery, imageSrc, type ImageKey } from "./imagery";
import type { ShopCategorySlug } from "./shop";

/**
 * DEMO CATALOGUE — products, prices and availability are FICTITIOUS.
 *
 * Shown only while no product is published from the back-office, always with
 * the « Catalogue de démonstration » banner. Demo items can be ordered only
 * in local mode (embedded database) or when SHOP_DEMO_ORDERS=1, so nobody can
 * place a real order for a fictitious product.
 */

export type Product = {
  slug: string;
  title: string;
  category: ShopCategorySlug;
  /** one-line selling point on cards */
  tagline: string;
  description: string;
  highlights: string[];
  /** GNF; null = « prix sur demande » */
  priceGnf: number | null;
  unit: string | null;
  /** local illustration photo, or an uploaded image URL (back-office) */
  image: ImageKey | null;
  imageUrl: string | null;
  gallery: string[];
  /** null = unknown, true = in stock, false = on order */
  inStock: boolean | null;
  lowStock: boolean;
  featured: boolean;
  demo: boolean;
};

const demo = (p: Omit<Product, "demo" | "imageUrl" | "gallery" | "lowStock"> & { lowStock?: boolean }): Product => ({
  imageUrl: null,
  gallery: [],
  lowStock: false,
  demo: true,
  ...p,
});

export const demoProducts: Product[] = [
  demo({
    slug: "peinture-acrylique-mate-interieure",
    title: "Peinture acrylique mate intérieure",
    category: "peinture-decoration",
    tagline: "Finition veloutée, lessivable, faible odeur.",
    description:
      "Peinture à l’eau pour murs et plafonds intérieurs. Elle couvre bien, sèche vite et laisse un fini mat profond qui masque les petites imperfections. Teintable dans de nombreuses nuances.",
    highlights: ["Base aqueuse, faible odeur", "Murs et plafonds", "Teintable à la demande", "Application rouleau ou pinceau"],
    priceGnf: 650000,
    unit: "seau de 20 L",
    image: "product-paint",
    inStock: true,
    featured: true,
  }),
  demo({
    slug: "kit-rouleau-pinceaux",
    title: "Kit rouleau, pinceaux et ruban",
    category: "peinture-decoration",
    tagline: "Tout le nécessaire pour peindre une pièce.",
    description:
      "Un rouleau poils moyens avec monture, deux pinceaux plats, un pinceau à rechampir et un rouleau de ruban de masquage. Le bon kit pour démarrer un chantier de peinture proprement.",
    highlights: ["Rouleau 180 mm + monture", "3 pinceaux", "Ruban de masquage", "Réutilisable"],
    priceGnf: 145000,
    unit: "kit",
    image: "product-brushes",
    inStock: true,
    featured: true,
  }),
  demo({
    slug: "nuancier-teintes",
    title: "Nuancier de teintes",
    category: "peinture-decoration",
    tagline: "Choisir sa couleur à la lumière du jour.",
    description:
      "Nuancier en éventail pour comparer les teintes chez vous, sous votre propre lumière. Nos équipes peuvent ensuite préparer la peinture à la teinte choisie.",
    highlights: ["Format éventail", "Teintes intérieures et façades", "Conseil couleur sur demande"],
    priceGnf: 90000,
    unit: "pièce",
    image: "product-colors",
    inStock: true,
    featured: false,
  }),
  demo({
    slug: "enduit-de-lissage",
    title: "Enduit de lissage",
    category: "peinture-decoration",
    tagline: "Des murs parfaitement lisses avant peinture.",
    description:
      "Enduit en poudre à gâcher pour reboucher et lisser les murs intérieurs. Ponçage facile, idéal pour préparer un support avant la peinture.",
    highlights: ["Rebouchage et lissage", "Ponçage facile", "Intérieur"],
    priceGnf: 210000,
    unit: "sac de 25 kg",
    image: "painting",
    inStock: true,
    lowStock: true,
    featured: false,
  }),
  demo({
    slug: "peinture-facade",
    title: "Peinture façade",
    category: "peinture-decoration",
    tagline: "Protège les murs extérieurs du soleil et des pluies.",
    description:
      "Peinture extérieure respirante pour façades, résistante aux UV et aux fortes pluies. Elle protège durablement l’enduit tout en laissant le mur évacuer l’humidité.",
    highlights: ["Résistante aux UV", "Respirante", "Pour climat tropical humide"],
    priceGnf: 720000,
    unit: "seau de 15 L",
    image: "pole-commerce",
    inStock: false,
    featured: true,
  }),
  demo({
    slug: "kit-epi-chantier",
    title: "Kit de protection chantier",
    category: "materiels-construction",
    tagline: "Casque, gants, lunettes et bouchons d’oreilles.",
    description:
      "L’équipement de protection individuelle de base pour chaque personne présente sur un chantier : casque, paire de gants, lunettes et protections auditives.",
    highlights: ["Casque réglable", "Gants de manutention", "Lunettes anti-projections", "Bouchons d’oreilles"],
    priceGnf: 260000,
    unit: "kit",
    image: "product-safety",
    inStock: true,
    featured: true,
  }),
  demo({
    slug: "niveau-a-bulle",
    title: "Niveau à bulle et jeu de forets",
    category: "materiels-construction",
    tagline: "Pour des poses droites du premier coup.",
    description: "Niveau en aluminium à trois fioles, livré avec un jeu de forets béton et bois de diamètres courants.",
    highlights: ["Niveau 60 cm, 3 fioles", "Forets béton et bois", "Coffret de rangement"],
    priceGnf: 185000,
    unit: "lot",
    image: "product-tools",
    inStock: true,
    featured: false,
  }),
  demo({
    slug: "lot-massette-burin",
    title: "Lot massette et burin",
    category: "materiels-construction",
    tagline: "L’outillage de base du maçon.",
    description: "Une massette à manche antivibration et un burin plat en acier traité, pour les travaux de démolition légère et de reprise.",
    highlights: ["Manche antivibration", "Acier traité", "Usage intensif"],
    priceGnf: 155000,
    unit: "lot",
    image: "product-masonry",
    inStock: true,
    featured: false,
  }),
  demo({
    slug: "perceuse-percussion",
    title: "Perceuse à percussion",
    category: "materiels-construction",
    tagline: "Perce béton, brique, bois et métal.",
    description: "Perceuse filaire avec fonction percussion, variateur de vitesse et poignée auxiliaire. Un outil polyvalent pour les fixations du quotidien.",
    highlights: ["Fonction percussion", "Variateur de vitesse", "Poignée auxiliaire"],
    priceGnf: 690000,
    unit: "pièce",
    image: "product-drill",
    inStock: true,
    lowStock: true,
    featured: true,
  }),
  demo({
    slug: "planches-bois-rabote",
    title: "Planches de bois raboté",
    category: "materiels-construction",
    tagline: "Pour coffrages soignés, étagères et mobilier.",
    description: "Planches rabotées quatre faces, prêtes à poser ou à transformer. Découpe aux dimensions sur demande.",
    highlights: ["Rabotées 4 faces", "Découpe sur demande", "Plusieurs essences"],
    priceGnf: null,
    unit: "le mètre linéaire",
    image: "materials",
    inStock: null,
    featured: false,
  }),
  demo({
    slug: "encres-serigraphie",
    title: "Encres de sérigraphie",
    category: "materiels-impression",
    tagline: "Couleurs vives et tenue au lavage.",
    description: "Lot de quatre encres à base d’eau pour l’impression sérigraphique sur textile et papier. Couleurs franches, mélangeables entre elles.",
    highlights: ["Lot de 4 couleurs", "Textile et papier", "Base aqueuse"],
    priceGnf: 320000,
    unit: "lot de 4 × 1 kg",
    image: "product-ink",
    inStock: true,
    featured: true,
  }),
  demo({
    slug: "bache-impression-grand-format",
    title: "Bâche pour impression grand format",
    category: "materiels-impression",
    tagline: "Pour enseignes, banderoles et kakémonos.",
    description: "Rouleau de bâche PVC compatible avec les imprimantes grand format, pour les supports intérieurs et extérieurs.",
    highlights: ["Intérieur et extérieur", "Compatible solvant et éco-solvant", "Laize sur demande"],
    priceGnf: null,
    unit: "rouleau",
    image: "pole-graphisme",
    inStock: null,
    featured: false,
  }),
  demo({
    slug: "kit-calligraphie",
    title: "Kit de calligraphie",
    category: "materiels-impression",
    tagline: "Pinceaux, encre et papier pour débuter.",
    description: "Un assortiment de pinceaux, une encre noire dense et un bloc de papier adapté, pour s’initier à la calligraphie ou préparer un atelier.",
    highlights: ["3 pinceaux", "Encre noire", "Bloc de papier"],
    priceGnf: 175000,
    unit: "kit",
    image: "calligraphy",
    inStock: true,
    featured: false,
  }),
];

/** Main picture of a product (uploaded image first, then the local illustration). */
export function productImageSrc(p: Pick<Product, "image" | "imageUrl">) {
  if (p.imageUrl) return p.imageUrl;
  return p.image && imagery[p.image].available ? imageSrc(p.image) : null;
}

/** true when the picture is a stock illustration, not a photo of the actual product */
export function productImageIsIllustration(p: Pick<Product, "image" | "imageUrl">) {
  return !p.imageUrl && Boolean(p.image);
}
