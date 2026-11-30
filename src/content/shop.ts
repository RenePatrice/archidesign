/**
 * Boutique — catégories du pôle 03 (commerce général).
 * Les produits viennent du back-office (table `products`) ; tant qu'aucun
 * n'est publié, un catalogue de démonstration (`products.ts`) s'affiche.
 */

export const shopCategories = [
  {
    slug: "peinture-decoration",
    title: "Peinture et décoration",
    short: "Peintures",
    blurb: "Peintures intérieures et façades, enduits, outils et accessoires.",
    items: ["Peintures intérieures", "Peintures extérieures", "Peintures décoratives", "Enduits", "Accessoires"],
    image: "product-paint",
    serviceRef: "commerce-general/peinture-decoration",
  },
  {
    slug: "materiels-construction",
    title: "Matériels de construction",
    short: "Chantier",
    blurb: "Outillage, équipements de protection et matériaux de chantier.",
    items: ["Outillage", "Matériels de chantier", "Équipements", "Accessoires", "Matériaux"],
    image: "product-tools",
    serviceRef: "commerce-general/materiels-construction",
  },
  {
    slug: "materiels-impression",
    title: "Matériels d’impression",
    short: "Impression",
    blurb: "Consommables, supports et fournitures pour l’impression et les arts graphiques.",
    items: ["Consommables", "Accessoires", "Équipements", "Fournitures graphiques"],
    image: "product-ink",
    serviceRef: "commerce-general/materiels-impression",
  },
] as const;

export type ShopCategorySlug = (typeof shopCategories)[number]["slug"];

export function categoryTitle(slug: string) {
  return shopCategories.find((c) => c.slug === slug)?.title ?? "Autres produits";
}

export const ORDER_STATUS = {
  en_attente: "Reçue",
  confirmee: "Confirmée",
  payee: "Payée",
  expediee: "En livraison",
  livree: "Livrée / retirée",
  annulee: "Annulée",
} as const;

export const PAYMENT_METHODS = {
  a_la_livraison: "Paiement à la livraison ou au retrait",
  mobile_money: "Mobile Money",
  virement: "Virement bancaire",
} as const;

export function formatGnf(n: number) {
  return `${new Intl.NumberFormat("fr-FR").format(Math.round(n))} GNF`;
}
