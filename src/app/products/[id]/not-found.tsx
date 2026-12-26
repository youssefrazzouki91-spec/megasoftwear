import { ArrowLeft, Search } from "lucide-react";

export default function ProductNotFound() {
  return <main className="product-not-found"><div><Search size={28} /></div><p className="section-kicker">PRODUIT INTROUVABLE</p><h1>Cette fiche n’existe pas ou plus.</h1><p>Le produit a peut-être été renommé. Retournez au catalogue pour découvrir les autres articles.</p><a className="button button-primary" href="/#catalogue"><ArrowLeft size={16} /> Retour au catalogue</a></main>;
}
