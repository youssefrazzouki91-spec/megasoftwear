"use client";

import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Heart,
  Mail,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { formatPrice, type Product } from "@/lib/catalog";
import ProductArt from "@/components/product-art";
import BrandLogo from "@/components/brand";
import FooterLegal from "@/components/footer-legal";

type StorefrontProps = { products: Product[] };
type NewsletterStatus = "idle" | "loading" | "success" | "error";

function Brand({ light = false }: { light?: boolean }) {
  return <BrandLogo light={light} href="#top" />;
}

function Stars({ small = false }: { small?: boolean }) {
  return (
    <span className={`stars ${small ? "stars-small" : ""}`} aria-label="5 étoiles">
      {[0, 1, 2, 3, 4].map((number) => <Star key={number} size={small ? 11 : 12} fill="currentColor" strokeWidth={1.5} />)}
    </span>
  );
}

function ProductCard({
  product,
  favorite,
  inCart,
  onFavorite,
  onAdd,
}: {
  product: Product;
  favorite: boolean;
  inCart: boolean;
  onFavorite: () => void;
  onAdd: () => void;
}) {
  const productUrl = `/products/${product.id}`;
  return (
    <article className="product-card">
      <div className="product-visual">
        <a className="product-image-button" href={productUrl} aria-label={`Voir la page de ${product.name}`}>
          <ProductArt product={product} />
          <span className="product-image-shade" />
          <span className="product-image-signature">MEGASOFTWEAR <span>/</span> DIGITAL GOODS</span>
        </a>
        {product.badge && <span className="product-badge"><span />{product.badge}</span>}
        <button
          className={`favorite-button ${favorite ? "is-favorite" : ""}`}
          onClick={onFavorite}
          aria-label={favorite ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`}
          aria-pressed={favorite}
        >
          <Heart size={17} fill={favorite ? "currentColor" : "none"} strokeWidth={1.7} />
        </button>
        <span className="format-tag">{product.format}</span>
      </div>
      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span className="product-rating">{product.reviews > 0 ? <><Star size={13} fill="currentColor" strokeWidth={1.6} /> <b>{product.rating}</b> <span>({product.reviews})</span></> : <span>Prix d’exemple</span>}</span>
        </div>
        <a className="product-title" href={productUrl}>{product.name} <ArrowUpRight size={15} /></a>
        <p>{product.description}</p>
        <div className="product-bottom">
          <div className="price"><strong>{formatPrice(product.price)}</strong>{product.compareAtPrice && <del>{formatPrice(product.compareAtPrice)}</del>}</div>
          <button className={`add-button ${inCart ? "added" : ""}`} onClick={onAdd} aria-label={`${inCart ? "Voir" : "Ajouter"} ${product.name} ${inCart ? "dans le panier" : "au panier"}`}>
            {inCart ? <Check size={16} /> : <Plus size={16} />}
            <span>{inCart ? "Ajouté" : "Ajouter"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Storefront({ products }: StorefrontProps) {
  const [category, setCategory] = useState("Tout voir");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(8);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [cartIds, setCartIds] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<NewsletterStatus>("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("nuvio-cart") || "[]");
      const savedFavorites = JSON.parse(localStorage.getItem("nuvio-favorites") || "[]");
      const validIds = new Set(products.map((product) => product.id));
      if (Array.isArray(savedCart)) setCartIds(savedCart.filter((id): id is string => typeof id === "string" && validIds.has(id)));
      if (Array.isArray(savedFavorites)) setFavorites(savedFavorites.filter((id): id is string => typeof id === "string" && validIds.has(id)));
    } catch {
      // A fresh cart is used if browser storage is unavailable or invalid.
    }
    setStorageReady(true);
  }, [products]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem("nuvio-cart", JSON.stringify(cartIds));
      localStorage.setItem("nuvio-favorites", JSON.stringify(favorites));
    } catch {
      // Shopping still works for the current session when storage is unavailable.
    }
  }, [cartIds, favorites, storageReady]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.innerWidth <= 800) setMobileSearch(true);
        window.setTimeout(() => searchRef.current?.focus(), 30);
      }
      if (event.key === "Escape") {
        setCartOpen(false);
        setMobileMenu(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!cartOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [cartOpen]);

  useEffect(() => { setVisibleCount(8); }, [category, query, favoritesOnly, sort]);

  const availableCategories = useMemo(() => {
    const preferred = ["Tout voir", "Adobe", "Autodesk", "Microsoft", "Logiciels", "Templates", "Productivité", "Design", "Marketing", "Business"];
    const extras = products.map((product) => product.category).filter((item) => !preferred.includes(item));
    return [...preferred, ...Array.from(new Set(extras))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const search = normalize(query.trim());
    const result = products.filter((product) => {
      const inCategory = category === "Tout voir" || product.category === category || (category === "Logiciels" && ["Adobe", "Autodesk", "Microsoft"].includes(product.category));
      const isFavorite = !favoritesOnly || favorites.includes(product.id);
      const matchesSearch = !search || normalize(`${product.name} ${product.category} ${product.description} ${product.format}`).includes(search);
      return inCategory && isFavorite && matchesSearch;
    });
    return [...result].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return Number(b.rating.replace(",", ".")) - Number(a.rating.replace(",", "."));
      return a.sortOrder - b.sortOrder;
    });
  }, [category, favorites, favoritesOnly, products, query, sort]);

  const cartProducts = products.filter((product) => cartIds.includes(product.id));
  const cartTotal = cartProducts.reduce((total, product) => total + product.price, 0);

  function scrollTo(id: string) {
    setMobileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showCategory(nextCategory: string) {
    setCategory(nextCategory);
    setFavoritesOnly(false);
    setQuery("");
    scrollTo("catalogue");
  }

  function toggleFavoritesView() {
    setFavoritesOnly((value) => !value);
    setCategory("Tout voir");
    setQuery("");
    scrollTo("catalogue");
  }

  function toggleFavorite(id: string) {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function addToCart(id: string) {
    setCartIds((current) => current.includes(id) ? current : [...current, id]);
    setCartOpen(true);
  }

  function closeCart() {
    setCartOpen(false);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCategory("Tout voir");
    setFavoritesOnly(false);
    setMobileSearch(false);
    scrollTo("catalogue");
  }

  async function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNewsletterStatus("loading");
    setNewsletterMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Une erreur est survenue.");
      setNewsletterStatus("success");
      setNewsletterMessage("Bienvenue dans la communauté Megasoftwear !");
      setNewsletterEmail("");
    } catch (error) {
      setNewsletterStatus("error");
      setNewsletterMessage(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }

  return (
    <div id="top" className="site-wrap">
      <div className="announcement">
        <span className="announcement-star">✳</span>
        <span>Des idées plein la tête ? <strong>On a les outils qu’il vous faut.</strong></span>
        <button onClick={() => showCategory("Tout voir")}>Découvrir la sélection <ArrowRight size={13} /></button>
      </div>

      <header className="site-header">
        <div className="header-inner shell">
          <Brand />
          <nav className="desktop-nav" aria-label="Navigation principale">
            <button className="nav-link active" onClick={() => showCategory("Tout voir")}>Découvrir</button>
            <button className="nav-link" onClick={() => showCategory("Adobe")}>Adobe</button>
            <button className="nav-link" onClick={() => showCategory("Autodesk")}>Autodesk</button>
            <button className="nav-link" onClick={() => showCategory("Logiciels")}>Tous les logiciels</button>
          </nav>
          <div className="header-actions">
            <form className="header-search" onSubmit={handleSearch} role="search">
              <button type="submit" aria-label="Rechercher"><Search size={17} /></button>
              <input ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setCategory("Tout voir"); setFavoritesOnly(false); }} placeholder="Rechercher..." aria-label="Rechercher un produit" />
              <kbd>⌘ K</kbd>
            </form>
            <button className="header-icon mobile-search-toggle" onClick={() => setMobileSearch((value) => !value)} aria-label="Ouvrir la recherche"><Search size={20} /></button>
            <button className={`header-icon header-favorites ${favoritesOnly ? "icon-active" : ""}`} onClick={toggleFavoritesView} aria-label="Voir mes favoris" aria-pressed={favoritesOnly}>
              <Heart size={20} fill={favoritesOnly ? "currentColor" : "none"} strokeWidth={1.7} />
              {favorites.length > 0 && <span className="small-count">{favorites.length}</span>}
            </button>
            <button className="cart-trigger" onClick={() => setCartOpen(true)} aria-label={`Ouvrir le panier, ${cartIds.length} produit${cartIds.length > 1 ? "s" : ""}`}>
              <ShoppingBag size={19} strokeWidth={1.7} /><span>Panier</span><span className="cart-count">{cartIds.length}</span>
            </button>
            <button className="header-icon mobile-menu-toggle" onClick={() => setMobileMenu((value) => !value)} aria-label={mobileMenu ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={mobileMenu}>
              {mobileMenu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {mobileSearch && (
          <form className="mobile-search shell" onSubmit={handleSearch} role="search">
            <Search size={18} />
            <input value={query} onChange={(event) => { setQuery(event.target.value); setCategory("Tout voir"); setFavoritesOnly(false); }} placeholder="Que recherchez-vous ?" aria-label="Rechercher un produit" autoFocus />
            <button type="submit">Rechercher</button>
          </form>
        )}
        {mobileMenu && (
          <nav className="mobile-nav shell" aria-label="Navigation mobile">
            <button onClick={() => showCategory("Tout voir")}>Découvrir <ArrowRight size={16} /></button>
            <button onClick={() => showCategory("Adobe")}>Adobe <ArrowRight size={16} /></button>
            <button onClick={() => showCategory("Autodesk")}>Autodesk <ArrowRight size={16} /></button>
            <button onClick={() => showCategory("Logiciels")}>Tous les logiciels <ArrowRight size={16} /></button>
            <button onClick={() => scrollTo("comment-ca-marche")}>Comment ça marche <ArrowRight size={16} /></button>
          </nav>
        )}
      </header>

      <main>
        <div className="shell">
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-art" aria-hidden="true" />
            <div className="hero-content">
              <div className="hero-eyebrow"><Sparkles size={13} fill="currentColor" /> LA BOUTIQUE DES IDÉES QUI AVANCENT</div>
              <h1 id="hero-title">De belles idées.<br /><span>De meilleurs outils.</span></h1>
              <p>Des logiciels et ressources digitales pour créer, concevoir et faire grandir tous vos projets.</p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={() => showCategory("Tout voir")}>Explorer les produits <ArrowRight size={17} /></button>
                <button className="hero-text-link" onClick={() => scrollTo("comment-ca-marche")}>Comment ça marche <ArrowUpRight size={16} /></button>
              </div>
              <div className="hero-proof">
                <div className="avatar-stack" aria-hidden="true"><span>M</span><span>A</span><span>S</span><span>J</span></div>
                <div><div className="proof-stars"><Sparkles size={12} /><strong>Adobe · Autodesk · et plus</strong></div><span>Les outils de vos plus belles idées</span></div>
              </div>
            </div>
            <div className="hero-float" aria-hidden="true">
              <span className="hero-float-icon"><Sparkles size={19} /></span>
              <span><strong>De l’idée à l’action</strong><small>Tout commence ici ✨</small></span>
              <span className="hero-float-arrow"><ArrowUpRight size={15} /></span>
            </div>
            <div className="hero-index" aria-hidden="true"><span /> LOGICIELS • CRÉATIVITÉ • IDÉES</div>
          </section>

          <section className="benefits" aria-label="Les avantages Megasoftwear">
            <div className="benefit"><span className="benefit-icon"><ArrowDownToLine size={20} /></span><div><strong>100% digital</strong><p>À portée de clic, partout</p></div></div>
            <div className="benefit"><span className="benefit-icon"><BadgeCheck size={20} /></span><div><strong>Qualité avant tout</strong><p>Des ressources sélectionnées</p></div></div>
            <div className="benefit"><span className="benefit-icon"><Zap size={20} /></span><div><strong>Simple et pratique</strong><p>Pour avancer à votre rythme</p></div></div>
            <div className="benefit"><span className="benefit-icon"><Heart size={20} /></span><div><strong>Fait pour vous</strong><p>Et vos projets ambitieux</p></div></div>
          </section>

          <section className="catalog-section" id="catalogue">
            <div className="section-heading">
              <div>
                <div className="section-kicker"><span /> LA SÉLECTION MEGASOFTWEAR</div>
                <h2>Les outils de vos grandes idées<span>.</span></h2>
                <p>Adobe, Autodesk et bien plus. Fiches, prix et licences de démonstration à personnaliser.</p>
              </div>
              <button className="section-heading-link" onClick={() => showCategory("Tout voir")}>Toute la collection <ArrowUpRight size={16} /></button>
            </div>
            <div className="catalog-toolbar">
              <div className="category-tabs" aria-label="Filtrer par catégorie">
                {availableCategories.map((item) => (
                  <button key={item} className={`category-tab ${category === item && !favoritesOnly ? "selected" : ""}`} onClick={() => { setCategory(item); setFavoritesOnly(false); }} aria-pressed={category === item && !favoritesOnly}>
                    {item}
                  </button>
                ))}
                {favoritesOnly && <button className="category-tab selected" onClick={() => setFavoritesOnly(false)}><Heart size={14} fill="currentColor" /> Mes favoris <X size={13} /></button>}
              </div>
              <label className="sort-control"><span>Trier par :</span><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Trier les produits"><option value="featured">Populaires</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option><option value="rating">Mieux notés</option></select><ChevronDown size={15} /></label>
            </div>
            <div className="catalog-count"><span>{favoritesOnly ? "Vos favoris" : query ? `Résultats pour « ${query} »` : "Notre sélection"}</span><span className="count-dot">·</span>{filteredProducts.length} produit{filteredProducts.length !== 1 ? "s" : ""}</div>
            {filteredProducts.length ? (
              <>
                <div className="product-grid">
                  {filteredProducts.slice(0, visibleCount).map((product) => <ProductCard key={product.id} product={product} favorite={favorites.includes(product.id)} inCart={cartIds.includes(product.id)} onFavorite={() => toggleFavorite(product.id)} onAdd={() => addToCart(product.id)} />)}
                </div>
                {visibleCount < filteredProducts.length && <div className="load-more"><button className="button button-outline" onClick={() => setVisibleCount((count) => count + 8)}>Voir plus de produits <ArrowRight size={16} /></button><p>{Math.min(visibleCount, filteredProducts.length)} produits affichés sur {filteredProducts.length}</p></div>}
              </>
            ) : (
              <div className="empty-results"><div><Search size={24} /></div><h3>Aucun produit trouvé</h3><p>{favoritesOnly ? "Vous n’avez pas encore ajouté de produit à vos favoris." : "Essayez une autre recherche ou explorez toute la sélection."}</p><button className="button button-outline" onClick={() => { setQuery(""); setCategory("Tout voir"); setFavoritesOnly(false); }}>Voir tous les produits <ArrowRight size={16} /></button></div>
            )}
          </section>

          <section className="how-section" id="comment-ca-marche">
            <div className="how-intro">
              <div className="section-kicker light-kicker"><span /> SIMPLE COMME BONJOUR</div>
              <h2>De l’idée à l’action,<br /><em>en toute simplicité.</em></h2>
              <p>Moins de temps à chercher, plus de temps à créer. On a réuni l’essentiel pour vous aider à avancer.</p>
              <button className="button button-white" onClick={() => showCategory("Tout voir")}>Trouver mon prochain outil <ArrowRight size={17} /></button>
              <div className="how-decoration" aria-hidden="true">✳</div>
            </div>
            <div className="how-steps">
              <div className="how-step"><span>01</span><div><h3>Explorez la sélection</h3><p>Découvrez des ressources pensées pour vos envies et vos projets.</p></div><ArrowUpRight size={18} /></div>
              <div className="how-step"><span>02</span><div><h3>Choisissez vos favoris</h3><p>Gardez les pépites qui vous inspirent à portée de main.</p></div><ArrowUpRight size={18} /></div>
              <div className="how-step"><span>03</span><div><h3>Donnez vie à vos idées</h3><p>Les bons outils sont là pour vous accompagner à chaque étape.</p></div><ArrowUpRight size={18} /></div>
            </div>
          </section>

          <section className="newsletter" id="newsletter">
            <div className="newsletter-graphic" aria-hidden="true"><Mail size={30} /><span className="newsletter-sparkle">✳</span></div>
            <div className="newsletter-copy"><div className="section-kicker"><span /> UN PEU D’INSPIRATION</div><h2>Les bonnes idées voyagent par e-mail.</h2><p>Nouveautés, inspiration et jolies découvertes. Promis, que du beau.</p></div>
            <div className="newsletter-form-wrap">
              <form className="newsletter-form" onSubmit={handleNewsletter}>
                <label className="sr-only" htmlFor="newsletter-email">Votre adresse e-mail</label>
                <input id="newsletter-email" type="email" placeholder="Votre adresse e-mail" required value={newsletterEmail} onChange={(event) => { setNewsletterEmail(event.target.value); if (newsletterStatus !== "idle") setNewsletterStatus("idle"); }} />
                <button type="submit" disabled={newsletterStatus === "loading"}>{newsletterStatus === "loading" ? "En cours..." : "Je m’inscris"} <ArrowRight size={16} /></button>
              </form>
              <p className={`newsletter-note ${newsletterStatus === "error" ? "form-error" : ""}`} aria-live="polite">{newsletterMessage || "Pas de spam, juste de bonnes choses. ✨"}</p>
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="shell footer-main">
          <div className="footer-about"><Brand light /><p>Les bons outils pour donner vie<br />à toutes vos grandes idées.</p><span>FAIT AVEC ✳ POUR LES CRÉATEURS</span></div>
          <div className="footer-column"><h3>Explorer</h3><button onClick={() => showCategory("Tout voir")}>Tous les produits</button><button onClick={() => showCategory("Adobe")}>Adobe</button><button onClick={() => showCategory("Autodesk")}>Autodesk</button><button onClick={() => showCategory("Logiciels")}>Tous les logiciels</button></div>
          <div className="footer-column"><h3>Megasoftwear</h3><button onClick={() => scrollTo("comment-ca-marche")}>Comment ça marche</button><button onClick={() => scrollTo("newsletter")}>La newsletter</button><button onClick={toggleFavoritesView}>Mes favoris</button><button onClick={() => setCartOpen(true)}>Mon panier</button><a href="/studio">Product Studio</a><a href="/paypal-setup">Configurer PayPal</a></div>
          <div className="footer-end"><div className="footer-bubble"><Sparkles size={19} /></div><h3>De belles choses<br />commencent ici.</h3><button onClick={() => showCategory("Tout voir")}>C’est parti <ArrowUpRight size={15} /></button></div>
        </div>
        <div className="shell footer-bottom"><span>© {new Date().getFullYear()} Megasoftwear. Tous droits réservés.</span><FooterLegal /><span>Imaginé pour les idées qui vont loin. <span>✳</span></span></div>
      </footer>

      {cartOpen && (
        <div className="overlay drawer-overlay" onMouseDown={closeCart}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Votre panier" onMouseDown={(event) => event.stopPropagation()}>
            <div className="drawer-heading"><div><span className="drawer-kicker">VOTRE SÉLECTION</span><h2>Mon panier <span>({cartProducts.length})</span></h2></div><button className="close-drawer" onClick={closeCart} aria-label="Fermer le panier"><X size={21} /></button></div>
            {cartProducts.length === 0 ? (
              <div className="empty-cart"><div className="empty-cart-icon"><ShoppingBag size={29} /></div><h3>Votre panier est encore vide.</h3><p>Il ne demande qu’à accueillir de belles idées.</p><button className="button button-primary" onClick={() => { closeCart(); showCategory("Tout voir"); }}>Explorer les produits <ArrowRight size={17} /></button></div>
            ) : (
              <>
                <div className="drawer-scroll"><p className="drawer-intro">De belles idées vous attendent ✨</p><div className="cart-items">{cartProducts.map((product) => <div className="cart-item" key={product.id}><div className="cart-item-image"><ProductArt product={product} compact /></div><div className="cart-item-info"><span>{product.category}</span><strong>{product.name}</strong><small>{product.format}</small><b>{formatPrice(product.price)}</b></div><button onClick={() => setCartIds((current) => current.filter((id) => id !== product.id))} aria-label={`Retirer ${product.name} du panier`}><Trash2 size={17} /></button></div>)}</div><div className="drawer-tip"><Sparkles size={17} /><span>Prix et licences présentés à titre d’exemple.</span></div></div>
                <div className="drawer-bottom"><div className="total-row"><span>Total</span><strong>{formatPrice(cartTotal)}</strong></div><p>Produits digitaux · Prix de démonstration</p><a className="button button-primary full-width" href="/checkout">Finaliser ma commande <ArrowRight size={17} /></a><div className="drawer-reassurance"><ShieldCheck size={15} /> Paiement PayPal disponible après configuration</div></div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
