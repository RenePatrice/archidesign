/**
 * Boutique — Niveau 2. Seules les catégories sont définies (pôle 03).
 * Le catalogue, le panier et les commandes s'appuieront sur les tables
 * `product_categories`, `products`, `orders` déjà prévues dans le schéma.
 */

export const shopCategories = [
  {
    slug: "peinture-decoration",
    title: "Peinture et décoration",
    items: ["Peintures intérieures", "Peintures extérieures", "Peintures décoratives", "Enduits", "Accessoires"],
    serviceRef: "commerce-general/peinture-decoration",
  },
  {
    slug: "materiels-construction",
    title: "Matériels de construction",
    items: ["Outillage", "Matériels de chantier", "Équipements", "Accessoires", "Matériaux"],
    serviceRef: "commerce-general/materiels-construction",
  },
  {
    slug: "materiels-impression",
    title: "Matériels d’impression",
    items: ["Consommables", "Accessoires", "Équipements", "Fournitures graphiques"],
    serviceRef: "commerce-general/materiels-impression",
  },
] as const;
