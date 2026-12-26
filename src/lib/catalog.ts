export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  badge: string | null;
  rating: string;
  reviews: number;
  format: string;
  sortOrder: number;
  longDescription?: string | null;
  features?: string[] | null;
  version?: string | null;
  licenseType?: string | null;
  platform?: string | null;
  requirements?: Record<string, string> | null;
  mediaId?: string | null;
};

type SoftwareSeed = { id: string; name: string; category: string; description: string; price: number };

// These are illustrative catalog entries, not offers for actual licenses.
const softwareSeeds: SoftwareSeed[] = [
  { id: "autodesk-autocad", name: "Autodesk AutoCAD", category: "Autodesk", description: "La référence pour vos dessins et projets de CAO en 2D et 3D.", price: 29900 },
  { id: "autodesk-revit", name: "Autodesk Revit", category: "Autodesk", description: "Concevez et coordonnez vos projets d’architecture en BIM.", price: 29900 },
  { id: "adobe-acrobat-pro", name: "Adobe Acrobat Pro", category: "Adobe", description: "Créez, modifiez et signez vos documents PDF en toute simplicité.", price: 7900 },
  { id: "adobe-photoshop", name: "Adobe Photoshop", category: "Adobe", description: "Donnez vie à toutes vos idées avec l’outil de création d’images.", price: 9900 },
  { id: "adobe-illustrator", name: "Adobe Illustrator", category: "Adobe", description: "Imaginez des logos et des illustrations vectorielles remarquables.", price: 9900 },
  { id: "adobe-creative-cloud", name: "Adobe Creative Cloud Pro", category: "Adobe", description: "Une collection d’applications créatives réunies au même endroit.", price: 24900 },
  { id: "adobe-premiere-pro", name: "Adobe Premiere Pro", category: "Adobe", description: "Racontez vos histoires avec des outils de montage vidéo créatifs.", price: 9900 },
  { id: "adobe-after-effects", name: "Adobe After Effects", category: "Adobe", description: "Créez des animations et effets visuels qui captivent.", price: 9900 },
  { id: "adobe-lightroom", name: "Adobe Lightroom", category: "Adobe", description: "Organisez et retouchez vos photos où que vous soyez.", price: 6900 },
  { id: "adobe-indesign", name: "Adobe InDesign", category: "Adobe", description: "Composez de superbes mises en page pour le print et le digital.", price: 9900 },
  { id: "adobe-audition", name: "Adobe Audition", category: "Adobe", description: "Enregistrez, mixez et sublimez vos projets audio.", price: 8900 },
  { id: "adobe-animate", name: "Adobe Animate", category: "Adobe", description: "Donnez du mouvement à vos personnages et illustrations.", price: 8900 },
  { id: "adobe-dreamweaver", name: "Adobe Dreamweaver", category: "Adobe", description: "Créez et gérez des sites et expériences web.", price: 8900 },
  { id: "adobe-express", name: "Adobe Express", category: "Adobe", description: "Créez rapidement des contenus visuels pour vos projets.", price: 4900 },
  { id: "adobe-firefly", name: "Adobe Firefly", category: "Adobe", description: "Explorez de nouvelles idées avec les outils créatifs d’IA.", price: 5900 },
  { id: "adobe-lightroom-classic", name: "Adobe Lightroom Classic", category: "Adobe", description: "Un espace de travail complet pour vos photos sur ordinateur.", price: 6900 },
  { id: "adobe-character-animator", name: "Adobe Character Animator", category: "Adobe", description: "Animez des personnages expressifs en temps réel.", price: 8900 },
  { id: "adobe-incopy", name: "Adobe InCopy", category: "Adobe", description: "Rédigez et collaborez sur vos projets éditoriaux.", price: 4900 },
  { id: "adobe-acrobat-standard", name: "Adobe Acrobat Standard", category: "Adobe", description: "Les outils essentiels pour travailler avec vos PDF.", price: 5900 },
  { id: "adobe-photoshop-elements", name: "Adobe Photoshop Elements", category: "Adobe", description: "Retouchez et partagez vos photos avec créativité.", price: 6900 },
  { id: "adobe-premiere-elements", name: "Adobe Premiere Elements", category: "Adobe", description: "Transformez vos souvenirs en vidéos à partager.", price: 6900 },
  { id: "adobe-substance", name: "Adobe Substance 3D", category: "Adobe", description: "Donnez de la matière à vos créations en trois dimensions.", price: 14900 },
  { id: "autodesk-3ds-max", name: "Autodesk 3ds Max", category: "Autodesk", description: "Modélisez et visualisez vos univers en 3D.", price: 29900 },
  { id: "autodesk-maya", name: "Autodesk Maya", category: "Autodesk", description: "Des outils d’animation et de modélisation 3D professionnels.", price: 29900 },
  { id: "autodesk-fusion", name: "Autodesk Fusion", category: "Autodesk", description: "Concevez et développez vos produits dans un espace intégré.", price: 16900 },
  { id: "autodesk-civil-3d", name: "Autodesk Civil 3D", category: "Autodesk", description: "Imaginez et documentez vos projets d’infrastructure.", price: 29900 },
  { id: "microsoft-office", name: "Microsoft Office 2024", category: "Microsoft", description: "Les applications essentielles pour travailler au quotidien.", price: 8900 },
  { id: "microsoft-365", name: "Microsoft 365", category: "Microsoft", description: "Vos outils de productivité et de collaboration réunis.", price: 7900 },
  { id: "windows-11-pro", name: "Windows 11 Pro", category: "Microsoft", description: "Un environnement de travail pensé pour les professionnels.", price: 9900 },
  { id: "sketchup-pro", name: "SketchUp Pro", category: "Logiciels", description: "Modélisez simplement vos idées et espaces en 3D.", price: 19900 },
];

const featuredDetails: Record<string, { longDescription: string; features: string[] }> = {
  "autodesk-autocad": {
    longDescription: "AutoCAD est présenté ici comme une solution de dessin technique et de conception assistée par ordinateur. Cette fiche décrit le produit sans affirmer de version, de licence ou de compatibilité non confirmée. Avant publication, ajoutez les informations officielles de l’offre que vous êtes autorisé à revendre.",
    features: ["Dessin technique et annotation", "Conception assistée par ordinateur", "Documentation de projets 2D et 3D"],
  },
  "autodesk-revit": {
    longDescription: "Revit est associé aux workflows de modélisation des informations du bâtiment (BIM). Les fonctions exactes, la version et les droits de licence doivent être confirmés avec l’éditeur ou un revendeur autorisé avant la vente.",
    features: ["Workflows de modélisation BIM", "Documentation de projets de construction", "Coordination entre les disciplines"],
  },
  "adobe-photoshop": {
    longDescription: "Photoshop est un logiciel de création et de retouche d’images. Cette page est un modèle de présentation : le prix, l’édition, la durée de licence et les modalités de livraison restent à renseigner à partir de votre offre réelle.",
    features: ["Retouche et composition d’images", "Outils de sélection et de masquage", "Création de visuels print et digitaux"],
  },
  "adobe-creative-cloud": {
    longDescription: "Creative Cloud regroupe plusieurs applications et services Adobe selon l’offre choisie. Les applications incluses, la durée de l’abonnement et les conditions d’activation doivent être vérifiées avant toute commercialisation.",
    features: ["Applications créatives selon l’offre", "Outils pour l’image, la vidéo et le design", "Services associés variables selon l’abonnement"],
  },
  "adobe-acrobat-pro": {
    longDescription: "Acrobat Pro est présenté pour les workflows autour des documents PDF. La présente fiche ne confirme ni version ni licence : complétez ces informations et les conditions de livraison avant publication.",
    features: ["Création et modification de documents PDF", "Outils de signature électronique", "Conversion et organisation de documents"],
  },
};

const softwareProducts: Product[] = softwareSeeds.map((product, index) => ({
  ...product,
  ...featuredDetails[product.id],
  longDescription: featuredDetails[product.id]?.longDescription ?? `${product.description} Cette fiche est un modèle à personnaliser avec les informations officielles du produit, les conditions de licence et les modalités de livraison que vous êtes autorisé à proposer.`,
  features: featuredDetails[product.id]?.features ?? ["Produit digital présenté dans une fiche dédiée", "Informations et visuel personnalisables", "Détails de licence à confirmer avant vente"],
  compareAtPrice: null,
  image: "/images/product-web.jpg",
  badge: "FICHE DÉMO",
  rating: "",
  reviews: 0,
  format: "Licence à définir",
  version: "Version à confirmer",
  licenseType: "Licence et durée à confirmer",
  platform: "Compatibilité à confirmer",
  requirements: { "Système": "À confirmer selon l’édition", "Espace disque": "À confirmer auprès de l’éditeur", "Connexion": "Selon les conditions de la licence" },
  sortOrder: index - 100,
}));

export const seedProducts: Product[] = [
  ...softwareProducts,
  {
    id: "productivity-os",
    name: "Productivity OS",
    category: "Productivité",
    description: "L’espace tout-en-un pour organiser vos projets et vos idées.",
    price: 2900,
    compareAtPrice: 4900,
    image: "/images/product-workspace.jpg",
    badge: "BEST-SELLER",
    rating: "4,9",
    reviews: 128,
    format: "Template Notion",
    sortOrder: 1,
  },
  {
    id: "brand-identity-kit",
    name: "Brand Identity Kit",
    category: "Design",
    description: "Tout ce qu’il faut pour créer une marque qui vous ressemble.",
    price: 3900,
    compareAtPrice: 5900,
    image: "/images/product-brand.jpg",
    badge: "COUP DE CŒUR",
    rating: "4,9",
    reviews: 86,
    format: "Canva · Figma",
    sortOrder: 2,
  },
  {
    id: "website-starter-kit",
    name: "Website Starter Kit",
    category: "Templates",
    description: "Un site remarquable, prêt à personnaliser en quelques clics.",
    price: 4900,
    compareAtPrice: 7900,
    image: "/images/product-web.jpg",
    badge: "NOUVEAU",
    rating: "5,0",
    reviews: 42,
    format: "Template web",
    sortOrder: 3,
  },
  {
    id: "social-media-bundle",
    name: "Social Media Bundle",
    category: "Marketing",
    description: "Des contenus qui attirent l’œil et racontent votre histoire.",
    price: 2400,
    compareAtPrice: 3900,
    image: "/images/product-social.jpg",
    badge: "POPULAIRE",
    rating: "4,8",
    reviews: 94,
    format: "Templates Canva",
    sortOrder: 4,
  },
  {
    id: "finance-dashboard",
    name: "Finance Dashboard",
    category: "Business",
    description: "Gardez une vue claire sur les chiffres de votre activité.",
    price: 1900,
    compareAtPrice: 2900,
    image: "/images/product-finance.jpg",
    badge: null,
    rating: "4,8",
    reviews: 63,
    format: "Notion · Excel",
    sortOrder: 5,
  },
  {
    id: "creator-content-kit",
    name: "Creator Content Kit",
    category: "Marketing",
    description: "Planifiez et créez du contenu qui vous ressemble vraiment.",
    price: 2700,
    compareAtPrice: 3900,
    image: "/images/product-content.jpg",
    badge: "NOUVEAU",
    rating: "4,9",
    reviews: 37,
    format: "Canva · Notion",
    sortOrder: 6,
  },
  {
    id: "daily-planner",
    name: "The Daily Planner",
    category: "Productivité",
    description: "Un peu plus de clarté et de douceur dans vos journées.",
    price: 1500,
    compareAtPrice: 2400,
    image: "/images/product-planner.jpg",
    badge: null,
    rating: "4,9",
    reviews: 112,
    format: "PDF · Notion",
    sortOrder: 7,
  },
  {
    id: "motion-studio",
    name: "Motion Studio Pro",
    category: "Logiciels",
    description: "Donnez du mouvement à vos plus belles idées créatives.",
    price: 3500,
    compareAtPrice: 5500,
    image: "/images/product-motion.jpg",
    badge: "SÉLECTION MEGASOFTWEAR",
    rating: "4,8",
    reviews: 56,
    format: "Pack créatif",
    sortOrder: 8,
  },
];

export const categories = ["Tout voir", "Adobe", "Autodesk", "Microsoft", "Logiciels", "Templates", "Productivité", "Design", "Marketing", "Business"];

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
