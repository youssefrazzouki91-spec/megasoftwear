import type { Metadata } from "next";
import { CreditCard, PackageSearch, ShieldCheck } from "lucide-react";
import InfoPageLayout from "@/components/info-page-layout";
import ContactForm from "@/components/contact-form";
import WhatsAppContact from "@/components/whatsapp-contact";

export const metadata: Metadata = { title: "Contactez-nous — Megasoftwear", description: "Contactez le support Megasoftwear pour une question produit, une commande, un paiement, une livraison ou un remboursement." };

export default function ContactPage() {
  return (
    <InfoPageLayout active="/contact" eyebrow="NOUS SOMMES LÀ POUR VOUS" title="Contactez-nous" intro="Une question sur un produit, une commande ou un paiement ? Envoyez-nous les détails via ce formulaire sécurisé.">
      <WhatsAppContact variant="card" />
      <div className="contact-topic-grid"><div><PackageSearch size={19} /><strong>Produits et livraison</strong><p>Indiquez le nom du produit et le problème rencontré.</p></div><div><CreditCard size={19} /><strong>Commande et paiement</strong><p>Ajoutez votre référence de commande si vous l’avez.</p></div><div><ShieldCheck size={19} /><strong>Confidentialité</strong><p>Ne transmettez jamais de mot de passe ou de données bancaires.</p></div></div>
      <ContactForm />
    </InfoPageLayout>
  );
}
