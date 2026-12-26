export const infoLinks = [
  { href: "/privacy-policy", label: "Politique de confidentialité", shortLabel: "Confidentialité" },
  { href: "/refund-policy", label: "Politique de remboursement", shortLabel: "Remboursements" },
  { href: "/shipping-policy", label: "Politique de livraison", shortLabel: "Livraison" },
  { href: "/contact", label: "Contactez-nous", shortLabel: "Contact" },
] as const;

export type InfoPageId = (typeof infoLinks)[number]["href"];
