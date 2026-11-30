/**
 * Articles de conseil (cahier des charges §13 : conseils d'architecture,
 * tendances design, peinture, innovations BTP). Contenu général, sans
 * statistique ni fait d'entreprise inventé. Utilisé tant qu'aucun article
 * n'est publié depuis le back-office.
 *
 * Format du corps : paragraphes séparés par une ligne vide, « ## » pour un
 * intertitre, « - » pour une liste.
 */

export type NewsCategory = "architecture" | "design" | "peinture" | "btp" | "graphisme" | "entreprise";

export const newsCategories: { value: NewsCategory; label: string }[] = [
  { value: "architecture", label: "Architecture" },
  { value: "design", label: "Design intérieur" },
  { value: "peinture", label: "Peinture" },
  { value: "btp", label: "BTP" },
  { value: "graphisme", label: "Arts graphiques" },
  { value: "entreprise", label: "Entreprise" },
];

export function newsCategoryLabel(value: string) {
  return newsCategories.find((c) => c.value === value)?.label ?? value;
}

export type NewsPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  publishedAt: string;
  coverUrl: string | null;
  body: string;
};

export const staticNews: NewsPost[] = [
  {
    slug: "preparer-son-projet-de-construction",
    title: "Préparer son projet de construction : les étapes à ne pas sauter",
    excerpt:
      "Programme, terrain, budget, conception, autorisations, chantier : une méthode simple pour aborder sereinement un projet de construction.",
    category: "architecture",
    publishedAt: "2026-11-30",
    coverUrl: null,
    body: `Construire est souvent le projet d’une vie. Les difficultés rencontrées sur un chantier trouvent presque toujours leur origine en amont : un besoin mal formulé, un budget sous-estimé ou une conception trop rapide. Voici les étapes qui permettent de bien démarrer.

## 1. Formuler le programme

Avant de parler de plans, listez vos besoins : nombre de pièces, usages, personnes qui vivront ou travailleront dans le lieu, évolutions prévisibles (agrandissement, étage futur, activité professionnelle). Ce programme est la base du dialogue avec l’architecte.

## 2. Connaître son terrain

- Vérifiez les documents fonciers et les limites de la parcelle.
- Observez l’orientation, les vents dominants, l’écoulement des eaux de pluie et le voisinage.
- Renseignez-vous auprès des services compétents sur les règles d’urbanisme applicables.

## 3. Fixer une enveloppe réaliste

Le budget doit couvrir les études, les travaux, les finitions, les raccordements et une marge pour les imprévus. Mieux vaut concevoir un projet évolutif, réalisé par phases, qu’un projet trop ambitieux laissé inachevé.

## 4. Concevoir avant de construire

Les plans et les vues 3D permettent de valider les volumes, la lumière et les circulations. Modifier un plan coûte peu ; modifier un mur construit coûte cher.

## 5. Suivre le chantier

Un suivi régulier des travaux, avec des comptes rendus et un interlocuteur identifié, est la meilleure garantie de qualité. Prévoyez des points de contrôle aux étapes clés : fondations, élévation, toiture, réseaux, finitions.

Chaque projet est unique : ces repères ne remplacent pas l’avis d’un professionnel qui connaît votre terrain et votre besoin.`,
  },
  {
    slug: "architecture-bioclimatique-climat-tropical",
    title: "Architecture bioclimatique : construire avec le climat tropical",
    excerpt:
      "Orientation, ventilation traversante, protection solaire et matériaux : des principes simples pour des bâtiments plus confortables et plus sobres.",
    category: "architecture",
    publishedAt: "2026-11-30",
    coverUrl: null,
    body: `L’architecture bioclimatique consiste à concevoir un bâtiment en tirant parti du climat plutôt qu’en le combattant à grand renfort d’équipements. Sous un climat chaud et humide, quelques principes font une vraie différence de confort.

## Se protéger du soleil

- Orienter les façades principales pour limiter l’exposition aux soleils bas du matin et de l’après-midi.
- Prévoir des débords de toiture, des auvents, des brise-soleil ou des galeries.
- Utiliser la végétation pour ombrager les façades et les espaces extérieurs.

## Faire circuler l’air

La ventilation traversante — des ouvertures sur des façades opposées — permet d’évacuer la chaleur et l’humidité. Les patios, les hauteurs sous plafond généreuses et les ouvertures hautes favorisent aussi le tirage naturel.

## Gérer l’eau

Les pluies abondantes imposent une attention particulière aux toitures, aux descentes d’eau, aux pentes et au drainage. La récupération des eaux de pluie peut être envisagée pour certains usages.

## Choisir les matériaux

Les matériaux locaux, lorsqu’ils sont adaptés, réduisent les transports et s’intègrent naturellement au paysage. Les toitures et murs exposés gagnent à être isolés ou ventilés pour limiter les apports de chaleur.

Ces principes se combinent dès l’esquisse : c’est à ce moment qu’ils coûtent le moins et rapportent le plus.`,
  },
  {
    slug: "reussir-peinture-exterieure",
    title: "Peinture extérieure : pourquoi la préparation fait toute la différence",
    excerpt:
      "Cloquage, moisissures, décoloration : la plupart des défauts d’une façade viennent d’une préparation insuffisante. Les bons réflexes.",
    category: "peinture",
    publishedAt: "2026-11-30",
    coverUrl: null,
    body: `Une façade repeinte qui s’écaille au bout de quelques mois : c’est un problème fréquent, et presque toujours évitable. La tenue d’une peinture dépend d’abord du support et de sa préparation.

## Diagnostiquer le support

- Repérer les traces d’humidité, les remontées capillaires et les infiltrations, et en traiter la cause.
- Identifier les fissures et leur nature.
- Vérifier l’adhérence des anciennes peintures.

## Préparer

Nettoyage, traitement des moisissures, grattage des parties non adhérentes, rebouchage et ponçage précèdent l’application d’une sous-couche adaptée au support. Cette étape représente souvent l’essentiel du temps de travail, et c’est normal.

## Choisir un système adapté

Pour l’extérieur, privilégiez des produits conçus pour les façades exposées au soleil et à la pluie. Demandez conseil sur la compatibilité entre la sous-couche, la peinture et le support existant.

## Appliquer dans de bonnes conditions

Évitez d’appliquer sous la pluie, sur un support humide ou en plein soleil aux heures les plus chaudes. Respectez les temps de séchage entre les couches.

Une peinture bien préparée coûte un peu plus au départ, mais dure beaucoup plus longtemps.`,
  },
  {
    slug: "preparer-fichier-impression-grand-format",
    title: "Bien préparer un fichier pour l’impression grand format",
    excerpt:
      "Résolution, fonds perdus, couleurs, typographies : la check-list pour une bâche ou une affiche réussie du premier coup.",
    category: "graphisme",
    publishedAt: "2026-11-30",
    coverUrl: null,
    body: `Une bâche floue ou un texte coupé au façonnage : ces erreurs se jouent au moment de préparer le fichier. Quelques règles simples évitent de réimprimer.

## Le bon format, à l’échelle

Créez votre document aux dimensions finales (ou à une échelle proportionnelle annoncée à l’imprimeur). Précisez le sens et les finitions : œillets, ourlets, fourreaux.

## Les fonds perdus et marges

- Prolongez les images et les aplats au-delà du format fini (fonds perdus).
- Gardez les textes et logos à distance des bords, surtout s’il y a des œillets.

## La résolution

Pour le grand format, la résolution nécessaire dépend de la distance de lecture : une bâche vue de loin tolère moins de pixels qu’une affiche lue de près. En cas de doute, demandez conseil avant de finaliser.

## Les couleurs et les polices

Travaillez en mode colorimétrique adapté à l’impression et vectorisez ou incorporez les polices. Les couleurs à l’écran ne sont pas exactement celles imprimées : un bon à tirer permet de valider.

## Le contrôle avant impression

Chez ARCHI-DESIGN, chaque fichier reçu est vérifié par l’équipe avant impression. Si une correction est nécessaire, nous vous le signalons avant de lancer la production.`,
  },
];
