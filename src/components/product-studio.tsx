"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, FileImage, ImagePlus, Info, Loader2, LockKeyhole, PackagePlus, ShieldCheck, UploadCloud } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import ProductArt from "@/components/product-art";
import Brand from "@/components/brand";
import FooterLegal from "@/components/footer-legal";
import type { Product } from "@/lib/catalog";

type FormState = {
  name: string;
  slug: string;
  category: string;
  description: string;
  longDescription: string;
  price: string;
  compareAtPrice: string;
  format: string;
  version: string;
  licenseType: string;
  platform: string;
  features: string;
};

const emptyForm: FormState = { name: "", slug: "", category: "Logiciels", description: "", longDescription: "", price: "", compareAtPrice: "", format: "Produit digital", version: "", licenseType: "", platform: "", features: "" };

export default function ProductStudio({ products, configured, initialProductId = "" }: { products: Product[]; configured: boolean; initialProductId?: string }) {
  const initialProduct = products.find((product) => product.id === initialProductId);
  const [selectedId, setSelectedId] = useState(initialProduct?.id ?? "");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [token, setToken] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ id: string; url: string } | null>(null);
  const currentProduct = useMemo(() => products.find((product) => product.id === selectedId), [products, selectedId]);

  useEffect(() => {
    if (initialProduct) selectProduct(initialProduct.id);
    // The initial product is applied once when the studio opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!image) { setPreview(""); return; }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function selectProduct(id: string) {
    const product = products.find((item) => item.id === id);
    setSelectedId(id);
    setResult(null);
    setError("");
    setImage(null);
    if (!product) { setForm(emptyForm); return; }
    setForm({
      name: product.name,
      slug: product.id,
      category: product.category,
      description: product.description,
      longDescription: product.longDescription || "",
      price: (product.price / 100).toFixed(2),
      compareAtPrice: product.compareAtPrice ? (product.compareAtPrice / 100).toFixed(2) : "",
      format: product.format,
      version: product.version || "",
      licenseType: product.licenseType || "",
      platform: product.platform || "",
      features: (product.features || []).join("\n"),
    });
  }

  function update(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setResult(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    if (!configured) { setError("Ajoutez d’abord ADMIN_TOKEN dans les variables d’environnement du site."); return; }
    if (!token) { setError("Saisissez votre jeton administrateur."); return; }
    if (!selectedId && !image) { setError("Choisissez une image de couverture pour le nouveau produit."); return; }
    setBusy(true);
    try {
      const body = new FormData();
      body.set("id", selectedId);
      Object.entries(form).forEach(([key, value]) => body.set(key, value));
      if (image) body.set("image", image);
      const response = await fetch("/api/admin/products", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible d’enregistrer le produit.");
      setResult(data);
      setImage(null);
      setToken("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="studio-page">
      <header className="checkout-header"><div className="checkout-header-inner shell"><Brand /><span className="checkout-header-secure"><LockKeyhole size={15} /> PRODUCT STUDIO</span><a className="checkout-back-link" href="/"><ArrowLeft size={16} /> Retour à la boutique</a></div></header>
      <main className="studio-main shell">
        <div className="setup-breadcrumb"><a href="/">Boutique</a><span>/</span><strong>Product Studio</strong></div>
        <div className="studio-heading"><div><div className="section-kicker"><span /> VOTRE CATALOGUE, ARTICLE PAR ARTICLE</div><h1>Ajouter un produit<span>.</span></h1><p>Créez sa fiche, téléversez son visuel et publiez sa page individuelle.</p></div><span className="studio-heading-icon"><PackagePlus size={27} /></span></div>
        {!configured && <div className="studio-config-warning"><Info size={21} /><div><strong>Product Studio nécessite une clé administrateur.</strong><p>Dans les variables d’environnement de votre hébergement, ajoutez <code>ADMIN_TOKEN</code> avec un mot de passe long et unique, puis redémarrez le site. Ne le partagez jamais publiquement.</p></div></div>}
        <form className="studio-form" onSubmit={handleSubmit}>
          <div className="studio-form-main">
            <section className="studio-panel"><div className="studio-panel-title"><span>01</span><div><h2>Choisir une fiche</h2><p>Créez un nouveau produit ou modifiez une page existante.</p></div></div><label htmlFor="studio-product">Produit à modifier</label><select id="studio-product" value={selectedId} onChange={(event) => selectProduct(event.target.value)}><option value="">＋ Créer un nouveau produit</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></section>
            <section className="studio-panel"><div className="studio-panel-title"><span>02</span><div><h2>Informations du produit</h2><p>Ces informations alimentent automatiquement la page individuelle.</p></div></div><div className="studio-fields-grid"><label>Nom du produit <b>*</b><input required maxLength={120} value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Ex. AutoCAD 2027" /></label><label>Catégorie <b>*</b><input required maxLength={50} value={form.category} onChange={(event) => update("category", event.target.value)} placeholder="Autodesk, Adobe…" /></label><label className="studio-field-wide">URL personnalisable <small>Facultatif pour un nouveau produit</small><div className="studio-slug-input"><span>/products/</span><input pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={100} readOnly={Boolean(selectedId)} value={form.slug} onChange={(event) => update("slug", event.target.value.toLowerCase())} placeholder="genere-automatiquement" /></div></label><label className="studio-field-wide">Description courte <b>*</b><textarea required minLength={10} maxLength={500} rows={3} value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Présentez le produit en une ou deux phrases." /></label><label className="studio-field-wide">Description complète<textarea maxLength={5000} rows={5} value={form.longDescription} onChange={(event) => update("longDescription", event.target.value)} placeholder="Détails, contenu de l’offre et informations utiles…" /></label><label>Prix actuel (€) <b>*</b><input required type="number" min="0.01" max="1000000" step="0.01" value={form.price} onChange={(event) => update("price", event.target.value)} placeholder="99.00" /></label><label>Ancien prix (€)<input type="number" min="0.01" max="1000000" step="0.01" value={form.compareAtPrice} onChange={(event) => update("compareAtPrice", event.target.value)} placeholder="Facultatif" /></label><label>Format<input maxLength={100} value={form.format} onChange={(event) => update("format", event.target.value)} placeholder="Licence numérique" /></label><label>Version<input maxLength={80} value={form.version} onChange={(event) => update("version", event.target.value)} placeholder="À confirmer" /></label><label>Type et durée de licence<input maxLength={120} value={form.licenseType} onChange={(event) => update("licenseType", event.target.value)} placeholder="Ex. 12 mois — à vérifier" /></label><label>Plateforme<input maxLength={120} value={form.platform} onChange={(event) => update("platform", event.target.value)} placeholder="Windows, macOS…" /></label><label className="studio-field-wide">Caractéristiques <small>Une par ligne, 8 maximum</small><textarea rows={4} maxLength={1600} value={form.features} onChange={(event) => update("features", event.target.value)} placeholder={"Première caractéristique\nDeuxième caractéristique\nTroisième caractéristique"} /></label></div></section>
            <section className="studio-panel"><div className="studio-panel-title"><span>03</span><div><h2>Autorisation</h2><p>Le jeton reste dans ce formulaire et n’est jamais enregistré dans le navigateur.</p></div></div><label htmlFor="studio-token">Jeton administrateur <b>*</b></label><input id="studio-token" type="password" autoComplete="off" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Votre ADMIN_TOKEN" /><p className="studio-privacy"><ShieldCheck size={14} /> Utilisé uniquement pour autoriser cette requête serveur.</p></section>
          </div>
          <aside className="studio-publish-column"><section className="studio-panel studio-upload-panel"><div className="studio-panel-title"><span>04</span><div><h2>Image de couverture</h2><p>JPG, PNG ou WebP · 5 Mo maximum.</p></div></div><label className="studio-image-drop" htmlFor="studio-image">{preview ? <img src={preview} alt="Nouvel aperçu de la couverture" /> : currentProduct ? <ProductArt product={currentProduct} /> : <span className="studio-upload-placeholder"><UploadCloud size={30} /><strong>Choisir votre visuel</strong><small>Cliquez pour parcourir vos fichiers</small></span>}<span className="studio-image-change"><ImagePlus size={15} /> {preview || currentProduct ? "Remplacer l’image" : "Ajouter une image"}</span></label><input className="sr-only" id="studio-image" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required={!selectedId} onChange={(event) => { setImage(event.target.files?.[0] || null); setError(""); }} />{image && <p className="studio-file-name"><FileImage size={14} /> {image.name} · {(image.size / 1024 / 1024).toFixed(2)} Mo</p>}<div className="studio-upload-note"><Info size={15} /><span>Le contrôle porte sur le contenu réel du fichier. Les SVG et fichiers exécutables sont refusés.</span></div></section><section className="studio-panel studio-submit-panel">{error && <div className="checkout-error" role="alert">{error}</div>}{result && <div className="studio-success" role="status"><CheckCircle2 size={21} /><div><strong>Produit enregistré !</strong><p>Sa page individuelle est prête.</p><a href={result.url}>Voir la page <ArrowUpRight size={14} /></a></div></div>}<button className="button button-primary studio-submit" type="submit" disabled={busy || !configured}>{busy ? <Loader2 className="spin" size={17} /> : <PackagePlus size={17} />}{busy ? "Enregistrement..." : selectedId ? "Enregistrer les modifications" : "Publier et créer la page"}<ArrowRight size={16} /></button><p>La page sera disponible à l’adresse <strong>/products/…</strong></p>{result && <a className="studio-edit-result" href={`/studio?product=${result.id}`}>Continuer à modifier cette fiche</a>}</section><div className="studio-license-note"><LockKeyhole size={16} /><p>Ce studio publie des fiches et images uniquement. N’y ajoutez pas de clés d’activation, cracks ou installateurs. Vérifiez vos droits de revente et configurez la livraison séparément.</p></div></aside>
        </form>
        <section className="studio-existing"><div><h2>Pages produit déjà disponibles</h2><p>Chaque article du catalogue possède déjà sa propre URL.</p></div><div>{products.slice(0, 8).map((product) => <a key={product.id} href={`/products/${product.id}`}>{product.name}<ArrowUpRight size={13} /></a>)}</div></section>
      </main>
      <footer className="checkout-footer shell studio-footer"><span>© {new Date().getFullYear()} Megasoftwear. Product Studio.</span><FooterLegal /></footer>
    </div>
  );
}
