import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "@/styles/commerce.css";
import "@/styles/info.css";
import "@/styles/whatsapp.css";
import WhatsAppContact from "@/components/whatsapp-contact";

export const metadata: Metadata = {
  title: "Megasoftwear — Les bons outils pour vos grandes idées",
  description: "Découvrez une sélection de produits digitaux, templates et ressources créatives pour donner vie à vos projets.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}<WhatsAppContact variant="floating" /></body>
    </html>
  );
}
