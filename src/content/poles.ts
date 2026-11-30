/**
 * Les cinq pôles d'activité (cahier des charges §3) et leurs prestations.
 * Les textes décrivent les métiers et la méthode ; ils ne contiennent aucun
 * chiffre, délai ou prix inventé.
 */

export type IllustrationKey =
  | "plan"
  | "axonometric"
  | "facade"
  | "interior"
  | "paint"
  | "furniture"
  | "print"
  | "calligraphy"
  | "screen"
  | "stamp"
  | "drawing"
  | "products"
  | "tools"
  | "learning"
  | "chain"
  | "climate";

export type ProjectCategory =
  | "architecture"
  | "construction"
  | "design-interieur"
  | "peinture"
  | "mobilier"
  | "impression"
  | "graphisme"
  | "calligraphie"
  | "dessin-art";

export type Service = {
  slug: string;
  title: string;
  /** one sentence, used on cards */
  summary: string;
  /** what the service covers (scope items) */
  scope: string[];
  description: string[];
  benefits: { title: string; text: string }[];
  /** ordered method steps */
  methods: { title: string; text: string }[];
  /** "pole/service" references */
  complementary: string[];
  /** realisation categories shown as related projects */
  projectCategories: ProjectCategory[];
  illustration: IllustrationKey;
};

export type Pole = {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  tagline: string;
  intro: string;
  /** dedicated features listed in the spec for this pôle */
  features: string[];
  illustration: IllustrationKey;
  /** colour universe of the pôle pages (cahier des charges §6 « univers par pôle ») */
  tone: "light" | "terracotta" | "sable" | "olive" | "dark";
  services: Service[];
};

export const poles: Pole[] = [
  // ---------------------------------------------------------------- 01
  {
    slug: "architecture-btp-design",
    number: "01",
    title: "Architecture, BTP et design",
    shortTitle: "Architecture & BTP",
    tagline: "Volumes, plans, chantiers et finitions.",
    intro:
      "De l’esquisse aux finitions, nous concevons et réalisons des espaces résidentiels, commerciaux et institutionnels adaptés au climat guinéen, aux usages et au budget de chaque client.",
    features: [
      "Portfolio architectural",
      "Plans et rendus 3D",
      "Galeries avant / après",
      "Demande de devis",
      "Consultation de projet",
    ],
    illustration: "axonometric",
    tone: "light",
    services: [
      {
        slug: "conception-architecturale",
        title: "Conception architecturale",
        summary:
          "Plans 2D, modélisation 3D et études pour vos projets résidentiels, commerciaux et institutionnels.",
        scope: [
          "Plans 2D",
          "Modélisation 3D",
          "Conception résidentielle",
          "Conception commerciale",
          "Conception institutionnelle",
          "Études et propositions architecturales",
        ],
        description: [
          "Un bon projet commence par une écoute attentive : vos usages, votre terrain, votre budget et vos ambitions. Nous traduisons ces éléments en un parti architectural clair, puis en plans précis et en vues 3D qui permettent de se projeter avant de construire.",
          "Nos conceptions intègrent les contraintes du climat tropical : orientation, ventilation naturelle, protection solaire, gestion des eaux de pluie et choix de matériaux adaptés, y compris locaux lorsque c’est pertinent.",
        ],
        benefits: [
          {
            title: "Se projeter avant de bâtir",
            text: "Les vues 3D et les plans cotés permettent de valider les volumes, la lumière et les circulations avant tout engagement de travaux.",
          },
          {
            title: "Un projet adapté au climat",
            text: "Orientation, ombrage et ventilation traversante sont pensés dès l’esquisse pour le confort et la sobriété énergétique.",
          },
          {
            title: "Des choix éclairés",
            text: "Plusieurs propositions argumentées vous aident à arbitrer entre esthétique, usage et budget.",
          },
        ],
        methods: [
          { title: "Écoute et programme", text: "Recueil des besoins, visite ou analyse du terrain, définition du programme et de l’enveloppe budgétaire." },
          { title: "Esquisse", text: "Premières intentions : implantation, volumes, organisation des espaces." },
          { title: "Avant-projet", text: "Plans 2D détaillés, modélisation 3D, choix des matériaux et ajustements avec vous." },
          { title: "Dossier final", text: "Plans d’exécution et documents nécessaires à la consultation des entreprises et aux démarches administratives." },
        ],
        complementary: [
          "architecture-btp-design/btp-construction",
          "architecture-btp-design/architecture-interieure-design",
          "solutions-integrees/projet-cle-en-main",
        ],
        projectCategories: ["architecture"],
        illustration: "plan",
      },
      {
        slug: "btp-construction",
        title: "BTP et construction",
        summary:
          "Construction, réalisation et suivi des travaux, finitions, rénovation et réhabilitation.",
        scope: [
          "Construction",
          "Réalisation et suivi des travaux",
          "Finitions",
          "Rénovation",
          "Réhabilitation",
        ],
        description: [
          "Nous accompagnons la réalisation de vos ouvrages, de la préparation du chantier à la réception. Le suivi régulier des travaux permet de tenir la qualité, les délais convenus et le budget.",
          "Pour les bâtiments existants, nous intervenons en rénovation et en réhabilitation : diagnostic, reprise des désordres, mise à niveau et finitions.",
        ],
        benefits: [
          { title: "Un chantier suivi", text: "Des points d’étape réguliers et un interlocuteur identifié tout au long des travaux." },
          { title: "La qualité des finitions", text: "Les finitions sont traitées avec le même soin que le gros œuvre : ce sont elles que l’on voit tous les jours." },
          { title: "Rénover plutôt que reconstruire", text: "Quand c’est possible, la réhabilitation valorise l’existant et maîtrise les coûts." },
        ],
        methods: [
          { title: "Préparation", text: "Lecture des plans, métrés, planning et organisation du chantier." },
          { title: "Réalisation", text: "Exécution des travaux par lots, contrôle des matériaux et de la mise en œuvre." },
          { title: "Suivi", text: "Visites de chantier, comptes rendus et arbitrages avec vous." },
          { title: "Réception", text: "Vérification des ouvrages, levée des réserves et remise des clés." },
        ],
        complementary: [
          "architecture-btp-design/conception-architecturale",
          "architecture-btp-design/peinture-batiment",
          "commerce-general/materiels-construction",
        ],
        projectCategories: ["construction"],
        illustration: "facade",
      },
      {
        slug: "architecture-interieure-design",
        title: "Architecture intérieure et design",
        summary:
          "Aménagement intérieur, décoration, bureaux, cuisines, salles de bains et optimisation des espaces.",
        scope: [
          "Aménagement intérieur",
          "Décoration",
          "Bureaux",
          "Cuisines",
          "Salles de bains",
          "Optimisation des espaces",
        ],
        description: [
          "Un intérieur réussi est d’abord un intérieur qui fonctionne. Nous repensons la distribution, la lumière, les rangements et les matières pour que chaque mètre carré serve votre quotidien.",
          "Logements, bureaux, commerces : nous concevons des ambiances contemporaines qui peuvent dialoguer avec les savoir-faire et les matières d’Afrique de l’Ouest.",
        ],
        benefits: [
          { title: "Des espaces optimisés", text: "Circulations, rangements et zones d’usage repensés pour gagner en confort." },
          { title: "Une ambiance cohérente", text: "Couleurs, matières, mobilier et éclairage composés comme un ensemble." },
          { title: "Des bureaux qui travaillent pour vous", text: "Accueil, postes de travail et salles de réunion conçus pour l’image et la productivité." },
        ],
        methods: [
          { title: "Diagnostic", text: "Relevé de l’existant, usages, contraintes techniques et budget." },
          { title: "Concept", text: "Planche d’ambiance, plan d’aménagement et premières vues." },
          { title: "Conception détaillée", text: "Plans techniques, choix des matériaux, du mobilier et des luminaires." },
          { title: "Réalisation", text: "Coordination des corps de métier jusqu’à la mise en place finale." },
        ],
        complementary: [
          "architecture-btp-design/conception-mobilier",
          "architecture-btp-design/peinture-batiment",
          "solutions-integrees/amenagement-commercial",
        ],
        projectCategories: ["design-interieur"],
        illustration: "interior",
      },
      {
        slug: "peinture-batiment",
        title: "Peinture bâtiment",
        summary:
          "Peinture intérieure et extérieure, décorative, enduits, revêtements, préparation des surfaces et conseil couleur.",
        scope: [
          "Peinture intérieure",
          "Peinture extérieure",
          "Peinture décorative",
          "Enduits",
          "Revêtements",
          "Préparation des surfaces",
          "Conseil couleur",
        ],
        description: [
          "La durabilité d’une peinture se joue avant le premier coup de rouleau : diagnostic du support, traitement de l’humidité, rebouchage et sous-couche adaptée. C’est particulièrement vrai sous un climat chaud et humide.",
          "Nous vous conseillons aussi sur les couleurs et les finitions, des teintes sobres aux effets décoratifs, pour l’intérieur comme pour les façades.",
        ],
        benefits: [
          { title: "Une tenue dans le temps", text: "Une préparation soignée et des produits adaptés limitent cloquage, moisissures et décoloration." },
          { title: "Le bon conseil couleur", text: "Des harmonies pensées pour la lumière du lieu et l’usage de chaque pièce." },
          { title: "Des effets décoratifs", text: "Enduits, textures et finitions décoratives pour donner du caractère aux murs." },
        ],
        methods: [
          { title: "Diagnostic du support", text: "État des murs, humidité, fissures, anciennes peintures." },
          { title: "Choix couleur et produits", text: "Teintes, finitions et systèmes de peinture adaptés au support et à l’exposition." },
          { title: "Préparation", text: "Protection, nettoyage, rebouchage, ponçage et sous-couche." },
          { title: "Application et contrôle", text: "Mise en œuvre en plusieurs couches et contrôle des finitions." },
        ],
        complementary: [
          "commerce-general/peinture-decoration",
          "architecture-btp-design/architecture-interieure-design",
          "formation/formation-peinture",
        ],
        projectCategories: ["peinture"],
        illustration: "paint",
      },
      {
        slug: "conception-mobilier",
        title: "Conception de mobiliers",
        summary:
          "Mobilier sur mesure, résidentiel et professionnel, et aménagement mobilier.",
        scope: [
          "Mobilier sur mesure",
          "Mobilier résidentiel",
          "Mobilier professionnel",
          "Aménagement mobilier",
        ],
        description: [
          "Le mobilier sur mesure s’ajuste exactement à l’espace et à l’usage : rangements intégrés, banques d’accueil, bureaux, dressings, cuisines.",
          "Nous dessinons chaque pièce en cohérence avec l’architecture intérieure, en choisissant des matériaux robustes et adaptés au climat.",
        ],
        benefits: [
          { title: "Au centimètre près", text: "Un mobilier qui épouse l’espace, sans perte de place." },
          { title: "Une identité propre", text: "Des pièces uniques qui prolongent le style du lieu ou de la marque." },
          { title: "Des matériaux adaptés", text: "Des essences et finitions choisies pour résister à l’usage et à l’humidité." },
        ],
        methods: [
          { title: "Relevé et besoins", text: "Mesures, usages, contraintes et style recherché." },
          { title: "Dessin", text: "Croquis, plans et vues 3D des pièces." },
          { title: "Validation", text: "Choix des matériaux, des finitions et de la quincaillerie." },
          { title: "Fabrication et pose", text: "Réalisation, livraison et installation." },
        ],
        complementary: [
          "architecture-btp-design/architecture-interieure-design",
          "solutions-integrees/amenagement-commercial",
        ],
        projectCategories: ["mobilier"],
        illustration: "furniture",
      },
    ],
  },

  // ---------------------------------------------------------------- 02
  {
    slug: "services-arts-graphiques",
    number: "02",
    title: "Prestations de services et arts graphiques",
    shortTitle: "Arts graphiques",
    tagline: "Typographie, couleurs, matières et compositions.",
    intro:
      "Impression, calligraphie, sérigraphie, cachets et dessin d’art : des savoir-faire graphiques pour communiquer, personnaliser et décorer, du petit format à la grande bâche.",
    features: [
      "Catalogue et galerie",
      "Commande personnalisée",
      "Dépôt de fichiers",
      "Choix des formats et quantités",
      "Demande de devis",
    ],
    illustration: "print",
    tone: "terracotta",
    services: [
      {
        slug: "impression-numerique",
        title: "Impression numérique",
        summary:
          "Documents, grand format, affiches, posters, bâches, banderoles, cartes de visite et flyers.",
        scope: [
          "Documents",
          "Grand format",
          "Affiches et posters",
          "Bâches et banderoles",
          "Cartes de visite",
          "Flyers",
        ],
        description: [
          "Du document administratif à la bâche de façade, nous imprimons vos supports avec un contrôle de fichier systématique : résolution, fonds perdus, couleurs.",
          "Vous pouvez déposer vos fichiers lors de la demande de devis ; notre équipe vérifie leur conformité technique avant toute impression.",
        ],
        benefits: [
          { title: "Contrôle des fichiers", text: "Chaque fichier est vérifié par l’équipe avant impression pour éviter les mauvaises surprises." },
          { title: "Tous les formats", text: "Petits tirages, grands formats et supports extérieurs." },
          { title: "Conseil support", text: "Papier, bâche ou adhésif : le bon support selon l’usage et la durée d’exposition." },
        ],
        methods: [
          { title: "Brief et fichiers", text: "Format, quantité, support, délai souhaité et dépôt des fichiers." },
          { title: "Vérification technique", text: "Contrôle de la résolution, des marges et des couleurs ; retour si correction nécessaire." },
          { title: "Bon à tirer", text: "Validation finale avant lancement." },
          { title: "Impression et finition", text: "Impression, découpe, œillets ou façonnage selon le support." },
        ],
        complementary: [
          "services-arts-graphiques/serigraphie",
          "commerce-general/materiels-impression",
          "formation/formation-arts-graphiques",
        ],
        projectCategories: ["impression", "graphisme"],
        illustration: "print",
      },
      {
        slug: "calligraphie",
        title: "Calligraphie",
        summary:
          "Créations artistiques, décoratives et événementielles, et personnalisation de supports.",
        scope: [
          "Créations artistiques",
          "Créations décoratives",
          "Calligraphie événementielle",
          "Personnalisation de supports",
        ],
        description: [
          "La calligraphie donne une présence unique à un mot, un nom ou une citation. Nous réalisons des pièces décoratives et des créations pour vos événements.",
          "Faire-part, menus, enseignes, œuvres murales : chaque création est réalisée sur mesure, selon le support et le style choisis.",
        ],
        benefits: [
          { title: "Des pièces uniques", text: "Chaque création est tracée pour vous, sur le support de votre choix." },
          { title: "Pour vos événements", text: "Une touche personnelle et élégante pour mariages, cérémonies et réceptions." },
          { title: "Décoration murale", text: "Des œuvres qui habillent un intérieur ou un espace professionnel." },
        ],
        methods: [
          { title: "Échange", text: "Texte, style d’écriture, support, dimensions et occasion." },
          { title: "Esquisse", text: "Proposition de composition et de style." },
          { title: "Réalisation", text: "Tracé de l’œuvre sur le support retenu." },
          { title: "Remise", text: "Livraison, ou pose pour les œuvres murales." },
        ],
        complementary: [
          "services-arts-graphiques/dessin-art",
          "formation/formation-arts-graphiques",
        ],
        projectCategories: ["calligraphie"],
        illustration: "calligraphy",
      },
      {
        slug: "serigraphie",
        title: "Sérigraphie",
        summary:
          "Marquage de textiles, vêtements, supports publicitaires et objets personnalisés.",
        scope: [
          "Textiles",
          "Vêtements",
          "Supports publicitaires",
          "Objets personnalisés",
        ],
        description: [
          "La sérigraphie offre des couleurs franches et une excellente tenue, idéale pour les tenues d’équipe, les événements et les supports promotionnels.",
          "Nous préparons les écrans à partir de vos visuels et vous conseillons sur les supports et le nombre de couleurs.",
        ],
        benefits: [
          { title: "Une excellente tenue", text: "Des encres résistantes au lavage et à l’usage." },
          { title: "Des couleurs franches", text: "Un rendu vif, fidèle à votre identité visuelle." },
          { title: "Adaptée aux séries", text: "Un procédé pertinent pour les tenues d’équipe et les campagnes." },
        ],
        methods: [
          { title: "Visuel et supports", text: "Réception du visuel, choix des supports, des tailles et des quantités." },
          { title: "Préparation", text: "Séparation des couleurs et préparation des écrans." },
          { title: "Échantillon", text: "Validation d’un premier tirage lorsque c’est nécessaire." },
          { title: "Production", text: "Impression, séchage et contrôle qualité." },
        ],
        complementary: [
          "services-arts-graphiques/impression-numerique",
          "formation/formation-arts-graphiques",
        ],
        projectCategories: ["impression", "graphisme"],
        illustration: "screen",
      },
      {
        slug: "cachets",
        title: "Cachets",
        summary: "Cachets professionnels, administratifs et personnalisés.",
        scope: ["Cachets professionnels", "Cachets administratifs", "Cachets personnalisés"],
        description: [
          "Le cachet reste un outil quotidien pour les entreprises, les administrations et les professions libérales. Nous réalisons des cachets nets et lisibles, conformes aux informations que vous nous transmettez.",
          "Une épreuve vous est soumise pour vérification avant fabrication.",
        ],
        benefits: [
          { title: "Lisibilité", text: "Une composition claire, pensée pour une empreinte nette." },
          { title: "Épreuve avant fabrication", text: "Vous validez le contenu et la mise en page avant production." },
          { title: "Sur mesure", text: "Formats, textes et logos selon votre usage." },
        ],
        methods: [
          { title: "Informations", text: "Texte, logo, format et type de cachet." },
          { title: "Épreuve", text: "Mise en page et envoi pour validation." },
          { title: "Fabrication", text: "Réalisation après accord." },
          { title: "Remise", text: "Contrôle de l’empreinte et remise." },
        ],
        complementary: ["services-arts-graphiques/impression-numerique"],
        projectCategories: ["graphisme"],
        illustration: "stamp",
      },
      {
        slug: "dessin-art",
        title: "Dessin d’art",
        summary:
          "Portraits, illustrations, dessins personnalisés et œuvres décoratives.",
        scope: ["Portraits", "Illustrations", "Dessins personnalisés", "Œuvres décoratives"],
        description: [
          "Portrait offert, illustration pour une publication ou œuvre destinée à un intérieur : le dessin d’art apporte une dimension humaine et sensible.",
          "Nous travaillons à partir de vos photos, références ou idées, avec une technique adaptée au rendu souhaité.",
        ],
        benefits: [
          { title: "Une œuvre personnelle", text: "Une création unique, réalisée à la main." },
          { title: "Des usages variés", text: "Cadeau, décoration, illustration éditoriale ou commerciale." },
          { title: "Un dialogue avec l’artiste", text: "Des étapes de validation pour que l’œuvre vous ressemble." },
        ],
        methods: [
          { title: "Brief", text: "Sujet, références, format, technique et usage." },
          { title: "Esquisse", text: "Proposition de composition à valider." },
          { title: "Réalisation", text: "Travail de l’œuvre jusqu’aux finitions." },
          { title: "Remise", text: "Livraison de l’original ou du fichier numérisé selon l’usage." },
        ],
        complementary: ["services-arts-graphiques/calligraphie", "formation/formation-arts-graphiques"],
        projectCategories: ["dessin-art"],
        illustration: "drawing",
      },
    ],
  },

  // ---------------------------------------------------------------- 03
  {
    slug: "commerce-general",
    number: "03",
    title: "Commerce général",
    shortTitle: "Commerce",
    tagline: "Peintures, matériels et fournitures.",
    intro:
      "Peintures et produits de décoration, matériels de construction et fournitures d’impression : des produits sélectionnés par des professionnels qui les utilisent sur leurs propres chantiers et ateliers.",
    features: [
      "Catalogue produits",
      "Recherche et filtres",
      "Fiches produits",
      "Demande de devis",
      "Commande en ligne (bientôt)",
    ],
    illustration: "products",
    tone: "sable",
    services: [
      {
        slug: "peinture-decoration",
        title: "Peinture et décoration",
        summary:
          "Peintures intérieures et extérieures, peintures décoratives, enduits et accessoires.",
        scope: [
          "Peintures intérieures",
          "Peintures extérieures",
          "Peintures décoratives",
          "Enduits",
          "Accessoires",
        ],
        description: [
          "Nous proposons des peintures et produits de décoration pour l’intérieur et l’extérieur, ainsi que les enduits et accessoires nécessaires à une mise en œuvre de qualité.",
          "Notre équipe peut vous conseiller sur le choix du produit selon le support, l’exposition et le rendu souhaité.",
        ],
        benefits: [
          { title: "Un conseil de praticien", text: "Des recommandations fondées sur l’expérience de nos équipes de peinture." },
          { title: "Tout pour le chantier", text: "Peintures, enduits et accessoires au même endroit." },
          { title: "Devis pour professionnels", text: "Une demande de devis pour les quantités importantes." },
        ],
        methods: [
          { title: "Votre besoin", text: "Surface, support, intérieur ou extérieur, rendu souhaité." },
          { title: "Conseil", text: "Sélection des produits et estimation des quantités." },
          { title: "Devis", text: "Proposition chiffrée selon disponibilité." },
          { title: "Retrait ou livraison", text: "Modalités convenues avec vous." },
        ],
        complementary: ["architecture-btp-design/peinture-batiment", "formation/formation-peinture"],
        projectCategories: ["peinture"],
        illustration: "paint",
      },
      {
        slug: "materiels-construction",
        title: "Matériels de construction",
        summary:
          "Outillage, matériels de chantier, équipements, accessoires et matériaux.",
        scope: ["Outillage", "Matériels de chantier", "Équipements", "Accessoires", "Matériaux"],
        description: [
          "Outillage, équipements et matériaux pour les professionnels du bâtiment comme pour les particuliers qui conduisent leurs propres travaux.",
          "Indiquez-nous votre liste ou votre projet : nous vous orientons vers les références adaptées.",
        ],
        benefits: [
          { title: "Une sélection professionnelle", text: "Des références choisies pour leur usage réel sur chantier." },
          { title: "Un interlocuteur unique", text: "Matériel et conseil technique au même endroit." },
          { title: "Devis sur liste", text: "Envoyez votre liste de besoins, nous vous répondons." },
        ],
        methods: [
          { title: "Liste ou projet", text: "Transmission de vos besoins." },
          { title: "Sélection", text: "Proposition de références adaptées." },
          { title: "Devis", text: "Chiffrage selon disponibilité." },
          { title: "Mise à disposition", text: "Retrait ou livraison selon les modalités convenues." },
        ],
        complementary: ["architecture-btp-design/btp-construction"],
        projectCategories: ["construction"],
        illustration: "tools",
      },
      {
        slug: "materiels-impression",
        title: "Matériels d’impression",
        summary:
          "Consommables, accessoires, équipements et fournitures graphiques.",
        scope: ["Consommables", "Accessoires", "Équipements", "Fournitures graphiques"],
        description: [
          "Consommables, accessoires et fournitures pour les ateliers d’impression, de sérigraphie et les créatifs.",
          "Nos équipes graphiques utilisent ces produits au quotidien et peuvent vous conseiller.",
        ],
        benefits: [
          { title: "Pour les ateliers", text: "Consommables et accessoires pour l’impression et la sérigraphie." },
          { title: "Conseil d’usage", text: "Des recommandations issues de notre propre atelier." },
          { title: "Devis", text: "Une réponse adaptée aux volumes professionnels." },
        ],
        methods: [
          { title: "Votre besoin", text: "Matériel, consommable ou référence recherchée." },
          { title: "Conseil", text: "Vérification de la compatibilité et alternatives." },
          { title: "Devis", text: "Chiffrage selon disponibilité." },
          { title: "Mise à disposition", text: "Retrait ou livraison." },
        ],
        complementary: ["services-arts-graphiques/impression-numerique", "services-arts-graphiques/serigraphie"],
        projectCategories: ["impression"],
        illustration: "products",
      },
    ],
  },

  // ---------------------------------------------------------------- 04
  {
    slug: "formation",
    number: "04",
    title: "Formation et développement des compétences",
    shortTitle: "Formation",
    tagline: "Parcours, programmes et apprenants.",
    intro:
      "Transmettre nos métiers aux jeunes et aux professionnels : architecture et outils numériques, peinture, arts graphiques et entrepreneuriat créatif.",
    features: [
      "Catalogue des formations",
      "Programmes",
      "Conditions d’admission",
      "Préinscription",
      "Calendrier (à venir)",
    ],
    illustration: "learning",
    tone: "olive",
    services: [
      {
        slug: "formation-architecture",
        title: "Formation en architecture",
        summary:
          "Dessin architectural, lecture de plans, AutoCAD, SketchUp, Revit/BIM, modélisation 3D et rendu photoréaliste.",
        scope: [
          "Dessin architectural",
          "Lecture de plans",
          "AutoCAD",
          "SketchUp",
          "Revit / BIM",
          "Modélisation 3D",
          "Rendu photoréaliste",
        ],
        description: [
          "Des bases du dessin à la maquette numérique : un parcours pour comprendre un plan, le produire et le présenter avec les outils utilisés en agence.",
          "Les contenus s’appuient sur des cas concrets issus de la pratique professionnelle.",
        ],
        benefits: [
          { title: "Des outils du métier", text: "AutoCAD, SketchUp, Revit : les logiciels utilisés en agence et en bureau d’études." },
          { title: "Des cas réels", text: "Des exercices tirés de projets d’architecture concrets." },
          { title: "Du plan au rendu", text: "Une progression du dessin 2D jusqu’à l’image photoréaliste." },
        ],
        methods: [
          { title: "Fondamentaux", text: "Dessin, échelles, conventions et lecture de plans." },
          { title: "DAO 2D", text: "Production de plans avec AutoCAD." },
          { title: "Modélisation", text: "SketchUp et Revit / BIM." },
          { title: "Présentation", text: "Rendu photoréaliste et mise en page de projet." },
        ],
        complementary: ["architecture-btp-design/conception-architecturale"],
        projectCategories: ["architecture"],
        illustration: "plan",
      },
      {
        slug: "formation-peinture",
        title: "Formation en peinture",
        summary:
          "Peinture bâtiment, techniques décoratives, préparation des surfaces et finitions.",
        scope: ["Peinture bâtiment", "Techniques décoratives", "Préparation des surfaces", "Finitions"],
        description: [
          "Apprendre les gestes et les règles qui font une peinture durable : diagnostic du support, préparation, choix des produits et application.",
          "Le parcours aborde aussi les techniques décoratives pour élargir l’offre des peintres.",
        ],
        benefits: [
          { title: "Une pratique encadrée", text: "Des exercices sur supports réels." },
          { title: "Des techniques décoratives", text: "Enduits, effets et finitions pour se démarquer." },
          { title: "Le métier complet", text: "De la préparation au contrôle des finitions." },
        ],
        methods: [
          { title: "Supports et produits", text: "Comprendre les supports et les systèmes de peinture." },
          { title: "Préparation", text: "Rebouchage, ponçage, traitement de l’humidité." },
          { title: "Application", text: "Outils, gestes et organisation du travail." },
          { title: "Décoratif", text: "Initiation aux techniques décoratives." },
        ],
        complementary: ["architecture-btp-design/peinture-batiment", "commerce-general/peinture-decoration"],
        projectCategories: ["peinture"],
        illustration: "paint",
      },
      {
        slug: "formation-arts-graphiques",
        title: "Formation en arts graphiques",
        summary:
          "Graphisme, sérigraphie, calligraphie, impression numérique et dessin artistique.",
        scope: ["Graphisme", "Sérigraphie", "Calligraphie", "Impression numérique", "Dessin artistique"],
        description: [
          "Un parcours créatif et technique pour concevoir des visuels et les produire : composition, typographie, préparation de fichiers, sérigraphie et calligraphie.",
          "La pratique en atelier complète l’apprentissage des outils numériques.",
        ],
        benefits: [
          { title: "Créer et produire", text: "Concevoir un visuel et maîtriser sa fabrication." },
          { title: "Atelier", text: "Pratique de la sérigraphie et de la calligraphie." },
          { title: "Fichiers prêts à imprimer", text: "Les règles de préparation qui évitent les erreurs coûteuses." },
        ],
        methods: [
          { title: "Bases graphiques", text: "Composition, couleur, typographie." },
          { title: "Outils numériques", text: "Création et préparation de fichiers." },
          { title: "Atelier", text: "Sérigraphie, calligraphie, dessin." },
          { title: "Projet", text: "Réalisation d’un projet complet." },
        ],
        complementary: [
          "services-arts-graphiques/impression-numerique",
          "services-arts-graphiques/serigraphie",
          "services-arts-graphiques/calligraphie",
        ],
        projectCategories: ["graphisme", "calligraphie", "dessin-art"],
        illustration: "calligraphy",
      },
      {
        slug: "formation-entrepreneuriat",
        title: "Formation en entrepreneuriat",
        summary:
          "Création d’activité, gestion de projets, commercialisation et entrepreneuriat créatif.",
        scope: ["Création d’activité", "Gestion de projets", "Commercialisation", "Entrepreneuriat créatif"],
        description: [
          "Transformer un savoir-faire en activité : structurer une offre, organiser ses projets, trouver ses clients et gérer son activité au quotidien.",
          "Un parcours pensé pour les artisans, techniciens et créatifs qui souhaitent se lancer.",
        ],
        benefits: [
          { title: "Structurer son offre", text: "Définir ses services, ses prix et sa cible." },
          { title: "Gérer ses projets", text: "Planifier, chiffrer et suivre un projet client." },
          { title: "Vendre", text: "Présenter son travail et développer sa clientèle." },
        ],
        methods: [
          { title: "Projet", text: "Clarifier son idée et son marché." },
          { title: "Organisation", text: "Gestion de projets et outils de suivi." },
          { title: "Commercialisation", text: "Communication et relation client." },
          { title: "Plan d’action", text: "Construire sa feuille de route." },
        ],
        complementary: ["solutions-integrees/projet-cle-en-main"],
        projectCategories: [],
        illustration: "learning",
      },
    ],
  },

  // ---------------------------------------------------------------- 05
  {
    slug: "solutions-integrees",
    number: "05",
    title: "Solutions intégrées et accompagnement",
    shortTitle: "Solutions intégrées",
    tagline: "Un interlocuteur, de la conception à la livraison.",
    intro:
      "Le pôle transversal d’ARCHI-DESIGN : réunir plusieurs expertises dans une même chaîne de valeur, coordonnées par un interlocuteur unique, de la conception à la livraison.",
    features: [
      "Coordination multi-métiers",
      "Interlocuteur unique",
      "Suivi par étapes",
      "Demande de devis globale",
    ],
    illustration: "chain",
    tone: "dark",
    services: [
      {
        slug: "projet-cle-en-main",
        title: "Projet clé en main",
        summary:
          "Conception architecturale, construction, design intérieur, mobilier et finitions coordonnés de bout en bout.",
        scope: [
          "Conception architecturale",
          "Construction",
          "Design intérieur",
          "Mobilier",
          "Peinture et finitions",
        ],
        description: [
          "Vous avez un projet, nous coordonnons les métiers. Plutôt que de consulter et synchroniser plusieurs prestataires, vous disposez d’un interlocuteur unique qui pilote l’ensemble.",
          "Les étapes sont claires et partagées : étude, conception, validation, réalisation et livraison.",
        ],
        benefits: [
          { title: "Un seul interlocuteur", text: "Moins de coordination pour vous, plus de cohérence pour le projet." },
          { title: "Une vision d’ensemble", text: "Architecture, intérieur et finitions pensés ensemble dès le départ." },
          { title: "Des étapes lisibles", text: "Étude, conception, validation, réalisation, livraison." },
        ],
        methods: [
          { title: "Étude", text: "Besoins, terrain, budget et calendrier." },
          { title: "Conception", text: "Architecture, intérieur, mobilier et choix des finitions." },
          { title: "Validation", text: "Arbitrages, ajustements et accord sur le projet." },
          { title: "Réalisation et livraison", text: "Pilotage des travaux et des corps de métier jusqu’à la remise des clés." },
        ],
        complementary: [
          "architecture-btp-design/conception-architecturale",
          "architecture-btp-design/btp-construction",
          "architecture-btp-design/architecture-interieure-design",
        ],
        projectCategories: ["architecture", "construction", "design-interieur"],
        illustration: "chain",
      },
      {
        slug: "amenagement-commercial",
        title: "Aménagement d’espaces professionnels",
        summary:
          "Design intérieur, mobilier, signalétique, impression et communication visuelle pour vos bureaux et commerces.",
        scope: [
          "Design intérieur",
          "Mobilier sur mesure",
          "Signalétique",
          "Impression et communication visuelle",
          "Décoration et finitions",
        ],
        description: [
          "Un commerce, une agence ou des bureaux sont aussi un support d’image. Nous réunissons l’aménagement, le mobilier, la signalétique et les supports imprimés pour une identité cohérente, de la façade au comptoir.",
          "Arts graphiques et architecture intérieure travaillent ensemble dès le concept.",
        ],
        benefits: [
          { title: "Une image cohérente", text: "Espace, mobilier et supports graphiques parlent le même langage." },
          { title: "Des métiers coordonnés", text: "Pas de rupture entre l’aménageur et l’imprimeur." },
          { title: "Prêt pour l’ouverture", text: "Une planification qui intègre tous les lots jusqu’aux finitions." },
        ],
        methods: [
          { title: "Brief d’image", text: "Identité, clientèle, usages et contraintes du lieu." },
          { title: "Concept global", text: "Aménagement, mobilier, signalétique et supports." },
          { title: "Production", text: "Travaux, fabrication du mobilier et impression." },
          { title: "Installation", text: "Pose, finitions et mise en place." },
        ],
        complementary: [
          "architecture-btp-design/architecture-interieure-design",
          "architecture-btp-design/conception-mobilier",
          "services-arts-graphiques/impression-numerique",
        ],
        projectCategories: ["design-interieur", "mobilier", "impression"],
        illustration: "interior",
      },
      {
        slug: "renovation-complete",
        title: "Rénovation complète",
        summary:
          "Réhabilitation, peinture, aménagement intérieur et décoration pour transformer un bien existant.",
        scope: ["Réhabilitation", "Peinture", "Aménagement intérieur", "Mobilier", "Décoration et finitions"],
        description: [
          "Transformer un logement ou un local existant demande de coordonner diagnostic, travaux, peinture, aménagement et décoration. Nous prenons en charge l’ensemble.",
          "Le résultat est documenté par des vues avant / après lorsque vous l’acceptez.",
        ],
        benefits: [
          { title: "Valoriser l’existant", text: "Moderniser un bien sans repartir de zéro." },
          { title: "Coordination complète", text: "Gros œuvre, peinture, intérieur et mobilier sous un même pilotage." },
          { title: "Avant / après", text: "Un résultat mesurable, documenté étape par étape." },
        ],
        methods: [
          { title: "Diagnostic", text: "État du bâti, besoins et budget." },
          { title: "Projet", text: "Programme de travaux, intérieur et finitions." },
          { title: "Travaux", text: "Réhabilitation, peinture et aménagement." },
          { title: "Livraison", text: "Finitions, décoration et remise." },
        ],
        complementary: [
          "architecture-btp-design/btp-construction",
          "architecture-btp-design/peinture-batiment",
          "architecture-btp-design/architecture-interieure-design",
        ],
        projectCategories: ["construction", "peinture", "design-interieur"],
        illustration: "facade",
      },
    ],
  },
];

/** Value chain of pôle 05 (spec §3). */
export const valueChain = [
  "Conception architecturale",
  "Construction",
  "Design intérieur",
  "Mobilier",
  "Peinture",
  "Signalétique",
  "Impression et communication visuelle",
  "Décoration et finition",
] as const;

export const workProcess = [
  { title: "Étude", text: "Écoute, analyse du besoin, du site et du budget." },
  { title: "Conception", text: "Esquisses, plans, vues 3D et choix des matériaux." },
  { title: "Validation", text: "Ajustements avec vous et accord sur le projet." },
  { title: "Réalisation", text: "Travaux, fabrication et suivi régulier." },
  { title: "Livraison", text: "Contrôle des finitions et remise du projet." },
] as const;

export function getPole(slug: string) {
  return poles.find((p) => p.slug === slug);
}

export function getService(poleSlug: string, serviceSlug: string) {
  const pole = getPole(poleSlug);
  const service = pole?.services.find((s) => s.slug === serviceSlug);
  return pole && service ? { pole, service } : undefined;
}

/** Resolve a "pole/service" reference. */
export function resolveServiceRef(ref: string) {
  const [p, s] = ref.split("/");
  return getService(p, s);
}

export function allServices() {
  return poles.flatMap((pole) => pole.services.map((service) => ({ pole, service })));
}
