"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronRight, CircleAlert, Download, Heart, Image as ImageIcon, Info, LockKeyhole, Monitor, PackageCheck, Share2, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import ProductArt from "@/components/product-art";
import Brand from "@/components/brand";
import FooterLegal from "@/components/footer-legal";
import { formatPrice, type Product } from "@/lib/catalog";

export default function ProductDetails({ product, relatedProducts, paypalConfigured, paypalMode }: { product: Product; relatedProducts: Product[]; paypalConfigured: boolean; paypalMode: "sandbox" | "live" }) {
  const [cartCount, setCartCount] = useState(0);
  const [added, setAdded] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [copied, setCopied] = useState(false);
  const isDemo = product.reviews === 0;
  const features = product.features?.length ? product.features : ["Produit digital avec fiche dédiée", "Informations personnalisables", "Conditions de licence à confirmer"];
  const requirements = product.requirements && Object.keys(product.requirements).length ? product.requirements : { "Plateforme": product.platform || "À confirmer", "Licence": product.licenseType || "À confirmer", "Livraison": "À configurer" };

  useEffect(() => {
    try {
      const cart = JSON.parse(localStorage.getItem("nuvio-cart") || "[]");
      const favorites = JSON.parse(localStorage.getItem("nuvio-favorites") || "[]");
      if (Array.isArray(cart)) { setCartCount(cart.length); setAdded(cart.includes(product.id)); }
      if (Array.isArray(favorites)) setFavorite(favorites.includes(product.id));
    } catch {
      // The product page remains usable if browser storage is unavailable.
    }
  }, [product.id]);

  function addToCart() {
    try {
      const saved = JSON.parse(localStorage.getItem("nuvio-cart") || "[]");
      const cart = Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
      const next = cart.includes(product.id) ? cart : [...cart, product.id].slice(0, 50);
      localStorage.setItem("nuvio-cart", JSON.stringify(next));
      setCartCount(next.length);
      setAdded(true);
    } catch {
      setAdded(true);
    }
  }

  function toggleFavorite() {
    try {
      const saved = JSON.parse(localStorage.getItem("nuvio-favorites") || "[]");
      const favorites = Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
      const next = favorites.includes(product.id) ? favorites.filter((id) => id !== product.id) : [...favorites, product.id];
      localStorage.setItem("nuvio-favorites", JSON.stringify(next));
      setFavorite(next.includes(product.id));
    } catch {
      setFavorite((value) => !value);
    }
  }

  async function shareProduct() {
    try {
      if (navigator.share) await navigator.share({ title: product.name, text: product.description, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2200); }
    } catch {
      // Closing the native share sheet does not change the product page.
    }
  }

  return (
    <div className="product-page">
      <header className="product-detail-header"><div className="shell product-detail-header-inner"><Brand light /><nav aria-label="Navigation produit"><a href="/">Boutique</a><a href="/#catalogue">Tous les produits</a><a href="/studio">Product Studio</a></nav><a className="product-header-cart" href="/checkout" aria-label={`Panier, ${cartCount} produits`}><ShoppingBag size={18} /><span>Panier</span><b>{cartCount}</b></a></div></header>
      <main>
        <div className="product-detail-top shell"><nav className="product-breadcrumb" aria-label="Fil d’Ariane"><a href="/">Boutique</a><ChevronRight size={13} /><a href="/#catalogue">{product.category}</a><ChevronRight size={13} /><span>{product.name}</span></nav><a className="product-back" href="/#catalogue"><ArrowLeft size={15} /> Retour au catalogue</a></div>
        <section className="product-detail-hero shell">
          <div className="product-detail-gallery"><div className="product-gallery-label"><span><ImageIcon size={14} /> APERÇU DU PRODUIT</span><span>MEGASOFTWEAR / {product.category.toUpperCase()}</span></div><div className="product-detail-art"><ProductArt product={product} /><span className="product-art-corner" aria-hidden="true">✳</span></div><div className="product-gallery-footer"><span>Visuel de présentation · {product.format}</span><button onClick={shareProduct}><Share2 size={14} /> {copied ? "Lien copié !" : "Partager"}</button></div></div>
          <div className="product-detail-summary"><div className="product-detail-eyebrow"><span>{product.category}</span>{product.badge && <b>{product.badge}</b>}</div><h1>{product.name}</h1><p className="product-detail-lead">{product.description}</p>{product.reviews > 0 ? <div className="product-detail-rating"><span>★★★★★</span><strong>{product.rating}/5</strong><small>{product.reviews} avis</small></div> : <div className="product-detail-rating demo-rating"><Sparkles size={14} /><span>Fiche produit personnalisable</span></div>}<div className="product-detail-price"><strong>{formatPrice(product.price)}</strong>{product.compareAtPrice && <del>{formatPrice(product.compareAtPrice)}</del>}{isDemo && <span>PRIX D’EXEMPLE</span>}</div>{isDemo && <div className="product-demo-notice"><CircleAlert size={18} /><p><strong>Offre en cours de configuration.</strong> Le prix, la version et la licence sont des exemples. Aucune clé ou licence n’est incluse.</p></div>}<dl className="product-quick-specs"><div><dt>Format</dt><dd>{product.format}</dd></div><div><dt>Version</dt><dd>{product.version || "À confirmer"}</dd></div><div><dt>Licence</dt><dd>{product.licenseType || "À confirmer"}</dd></div></dl><div className="product-purchase-actions"><button className="button button-primary product-add-button" onClick={addToCart}><ShoppingBag size={18} />{added ? "Ajouté au panier" : "Ajouter au panier"}<ArrowRight size={17} /></button><button className={`product-favorite-button ${favorite ? "active" : ""}`} onClick={toggleFavorite} aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"} aria-pressed={favorite}><Heart size={20} fill={favorite ? "currentColor" : "none"} /></button></div>{added && <div className="product-added-panel" role="status"><CheckCircle2 size={18} /><span>Ce produit est dans votre panier.</span><a href="/checkout">Voir ma commande <ArrowRight size={14} /></a></div>}<div className="product-detail-assurances"><span><ShieldCheck size={16} />{paypalConfigured ? `PayPal ${paypalMode === "sandbox" ? "sandbox" : "disponible"}` : "PayPal à configurer"}</span><span><LockKeyhole size={16} /> Commande transparente</span><span><PackageCheck size={16} /> Livraison à définir</span></div></div>
        </section>
        <div className="product-detail-body shell"><div className="product-detail-main-column"><section className="product-info-section"><div className="section-kicker"><span /> DÉCOUVRIR LE PRODUIT</div><h2>À propos de cette offre</h2><p className="product-long-description">{product.longDescription || `${product.description} Consultez les détails ci-dessous et contactez le vendeur pour confirmer les conditions exactes avant votre achat.`}</p></section><section className="product-info-section"><h2>Ce que vous trouverez dans cette fiche</h2><div className="product-feature-grid">{features.map((feature, index) => <div key={`${feature}-${index}`}><span><Check size={16} /></span><p>{feature}</p></div>)}</div></section><section className="product-info-section"><div className="product-requirements-heading"><Monitor size={20} /><h2>Compatibilité et prérequis</h2></div><div className="product-requirements-table">{Object.entries(requirements).map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><p className="product-requirements-note">Vérifiez toujours les prérequis officiels de l’éditeur pour la version exacte avant l’achat.</p></section></div><aside className="product-offer-sidebar"><div className="product-offer-card"><div className="section-kicker"><span /> DÉTAILS DE L’OFFRE</div><h2>Informations pratiques</h2><dl><div><dt>Produit</dt><dd>{product.name}</dd></div><div><dt>Catégorie</dt><dd>{product.category}</dd></div><div><dt>Format</dt><dd>{product.format}</dd></div><div><dt>Version</dt><dd>{product.version || "À confirmer"}</dd></div><div><dt>Plateforme</dt><dd>{product.platform || "À confirmer"}</dd></div><div><dt>Type de licence</dt><dd>{product.licenseType || "À confirmer"}</dd></div></dl><div className="product-delivery-status"><Download size={19} /><div><strong>Livraison non configurée</strong><p>Aucun fichier, installateur ou code d’activation n’est joint à cette fiche.</p></div></div><a className="product-edit-link" href={`/studio?product=${product.id}`}>Modifier cette fiche <ArrowUpRight size={14} /></a></div><div className="product-help-card"><Info size={18} /><div><strong>Une question avant l’achat ?</strong><p>Confirmez la version, la licence et la compatibilité avec le vendeur.</p></div></div></aside></div>
        <div className="product-trademark-note shell"><ShieldCheck size={18} /><p><strong>À propos des marques et des licences.</strong> Les noms Adobe, Autodesk, Microsoft et autres marques appartiennent à leurs propriétaires respectifs. Leur présence ici ne signifie ni affiliation ni garantie d’authenticité. Seules des offres que vous êtes légalement autorisé à revendre doivent être publiées.</p></div>
        {relatedProducts.length > 0 && <section className="related-products shell"><div className="related-heading"><div><div className="section-kicker"><span /> CONTINUER À EXPLORER</div><h2>Vous aimerez aussi</h2></div><a href="/#catalogue">Tout le catalogue <ArrowRight size={15} /></a></div><div className="related-grid">{relatedProducts.map((item) => <a className="related-card" href={`/products/${item.id}`} key={item.id}><div className="related-card-image"><ProductArt product={item} /><span><ArrowUpRight size={16} /></span></div><div className="related-card-copy"><small>{item.category}</small><h3>{item.name}</h3><div><strong>{formatPrice(item.price)}</strong><span>Voir la fiche <ArrowRight size={13} /></span></div></div></a>)}</div></section>}
      </main>
      <footer className="product-detail-footer"><div className="shell product-footer-top"><span>© {new Date().getFullYear()} Megasoftwear. Des outils pour vos idées.</span><div><a href="/paypal-setup">Configurer PayPal</a><a href="/studio">Gérer les produits</a></div></div><FooterLegal className="shell product-footer-legal" /></footer>
    </div>
  );
}
