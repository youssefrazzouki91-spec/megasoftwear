import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, LockKeyhole, MessageCircle } from "lucide-react";
import Brand from "@/components/brand";
import FooterLegal from "@/components/footer-legal";
import { infoLinks, type InfoPageId } from "@/lib/info-links";

type InfoPageLayoutProps = {
  active: InfoPageId;
  eyebrow: string;
  title: string;
  intro: string;
  updated?: string;
  children: ReactNode;
};

export default function InfoPageLayout({ active, eyebrow, title, intro, updated, children }: InfoPageLayoutProps) {
  return (
    <div className="info-page">
      <header className="info-header"><div className="info-header-inner shell"><Brand /><span className="info-header-label"><LockKeyhole size={14} /> INFORMATIONS & ASSISTANCE</span><a className="info-back-link" href="/"><ArrowLeft size={15} /> Retour à la boutique</a></div></header>
      <main className="info-main shell">
        <nav className="info-breadcrumb" aria-label="Fil d’Ariane"><a href="/">Boutique</a><ChevronRight size={13} /><span>Informations</span><ChevronRight size={13} /><strong>{infoLinks.find((link) => link.href === active)?.shortLabel}</strong></nav>
        <div className="info-heading"><div className="section-kicker"><span /> {eyebrow}</div><h1>{title}<span>.</span></h1><p>{intro}</p>{updated && <small>Dernière mise à jour : {updated}</small>}</div>
        <div className="info-layout">
          <article className="info-article">{children}</article>
          <aside className="info-sidebar">
            <div className="info-nav-card"><span className="info-nav-title">INFORMATIONS</span><nav aria-label="Pages d’information">{infoLinks.map((link) => <a key={link.href} href={link.href} className={active === link.href ? "active" : ""} aria-current={active === link.href ? "page" : undefined}><span>{link.label}</span><ArrowRight size={14} /></a>)}</nav></div>
            {active !== "/contact" && <div className="info-help-card"><span><MessageCircle size={21} /></span><h2>Une question ?</h2><p>Notre formulaire de contact vous permet de nous transmettre votre demande et votre référence de commande.</p><a href="/contact">Contactez-nous <ArrowRight size={14} /></a></div>}
          </aside>
        </div>
      </main>
      <footer className="info-footer"><div className="shell"><span>© {new Date().getFullYear()} Megasoftwear. Tous droits réservés.</span><FooterLegal /></div></footer>
    </div>
  );
}
