"use client";

import { ArrowLeft, ArrowRight, BadgeCheck, Check, CheckCircle2, ChevronRight, CreditCard, Info, LockKeyhole, Mail, ShieldCheck, ShoppingBag, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import ProductArt from "@/components/product-art";
import Brand from "@/components/brand";
import FooterLegal from "@/components/footer-legal";
import { formatPrice, type Product } from "@/lib/catalog";

type PayPalButton = { render: (container: HTMLElement) => Promise<void>; close?: () => Promise<void> };
type PayPalOptions = {
  style: { layout: "vertical"; color: "gold"; shape: "rect"; label: "paypal"; height: number };
  createOrder: () => Promise<string>;
  onApprove: (data: { orderID: string }) => Promise<void>;
  onCancel: () => void;
  onError: (error: unknown) => void;
};

declare global {
  interface Window { paypal?: { Buttons: (options: PayPalOptions) => PayPalButton } }
}

type Confirmation = { id: string; paid: boolean };

export default function Checkout({ products, paypalClientId, paypalMode }: { products: Product[]; paypalClientId: string; paypalMode: "sandbox" | "live" }) {
  const [cartIds, setCartIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [sdkState, setSdkState] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const paypalContainer = useRef<HTMLDivElement>(null);
  const latestOrder = useRef({ email: "", productIds: [] as string[] });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nuvio-cart") || "[]");
      const validIds = new Set(products.map((product) => product.id));
      if (Array.isArray(saved)) setCartIds(Array.from(new Set(saved.filter((id): id is string => typeof id === "string" && validIds.has(id)))));
    } catch {
      // Start with an empty cart if storage is unavailable.
    }
    setReady(true);
  }, [products]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("nuvio-cart", JSON.stringify(cartIds)); } catch { /* Checkout remains usable in this session. */ }
  }, [cartIds, ready]);

  useEffect(() => {
    if (!paypalClientId) return;
    const script = document.createElement("script");
    const params = new URLSearchParams({ "client-id": paypalClientId, currency: "EUR", intent: "capture", components: "buttons" });
    script.src = `https://www.paypal.com/sdk/js?${params.toString()}`;
    script.async = true;
    script.onload = () => setSdkState(window.paypal ? "ready" : "error");
    script.onerror = () => setSdkState("error");
    document.body.appendChild(script);
    return () => { script.remove(); };
  }, [paypalClientId]);

  const cartProducts = products.filter((product) => cartIds.includes(product.id));
  const total = cartProducts.reduce((sum, product) => sum + product.price, 0);
  const validEmail = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canPay = validEmail && acknowledged && cartProducts.length > 0;
  latestOrder.current = { email: email.trim(), productIds: cartIds };

  useEffect(() => {
    if (!paypalClientId || sdkState !== "ready" || !canPay || !paypalContainer.current || !window.paypal) return;
    const container = paypalContainer.current;
    let active = true;
    const buttons = window.paypal.Buttons({
      style: { layout: "vertical", color: "gold", shape: "rect", label: "paypal", height: 48 },
      createOrder: async () => {
        setError("");
        const response = await fetch("/api/paypal/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(latestOrder.current),
        });
        const data = await response.json();
        if (!response.ok || !data.id) {
          setError(data.error || "Impossible de démarrer le paiement PayPal.");
          throw new Error("PayPal order creation failed");
        }
        return data.id as string;
      },
      onApprove: async (data) => {
        setBusy(true);
        setError("");
        try {
          const response = await fetch("/api/paypal/capture-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderID }),
          });
          const result = await response.json();
          if (!response.ok || result.status !== "paid") throw new Error(result.error || "Le paiement n’a pas pu être confirmé.");
          setConfirmation({ id: result.id, paid: true });
          setCartIds([]);
        } catch (captureError) {
          setError(captureError instanceof Error ? captureError.message : "Le paiement n’a pas pu être confirmé.");
        } finally {
          setBusy(false);
        }
      },
      onCancel: () => setError("Le paiement a été annulé. Vous pouvez réessayer quand vous le souhaitez."),
      onError: () => setError((current) => current || "PayPal est momentanément indisponible. Veuillez réessayer."),
    });
    buttons.render(container).catch(() => { if (active) setError("Impossible de charger le bouton PayPal."); });
    return () => {
      active = false;
      if (buttons.close) void buttons.close().catch(() => undefined);
      container.innerHTML = "";
    };
  }, [paypalClientId, sdkState, canPay]);

  async function handleDemoOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPay || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), productIds: cartIds }),
      });
      const data = await response.json();
      if (!response.ok || !data.id) throw new Error(data.error || "Impossible d’enregistrer votre demande.");
      setConfirmation({ id: data.id, paid: false });
      setCartIds([]);
    } catch (orderError) {
      setError(orderError instanceof Error ? orderError.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <div className="checkout-header-inner shell">
          <Brand />
          <span className="checkout-header-secure"><LockKeyhole size={15} /> ESPACE DE COMMANDE</span>
          <a className="checkout-back-link" href="/"><ArrowLeft size={16} /> Retour à la boutique</a>
        </div>
      </header>
      <main className="checkout-main shell">
        <div className="checkout-breadcrumb"><a href="/">Boutique</a><ChevronRight size={14} /><span>Panier</span><ChevronRight size={14} /><strong>Commande</strong></div>
        <div className="checkout-page-heading"><div><div className="section-kicker"><span /> VOTRE SÉLECTION VOUS ATTEND</div><h1>Finaliser ma commande<span>.</span></h1><p>Encore une petite étape avant de passer à l’action.</p></div><div className="checkout-step-label"><span><Check size={13} /></span> Panier <i /> <b>02</b> Commande</div></div>

        {!ready ? <div className="checkout-loading">Chargement de votre sélection...</div> : confirmation ? (
          <div className="checkout-confirmation"><div className="confirmation-icon"><Check size={28} /></div><div className="section-kicker"><span /> {confirmation.paid ? "PAIEMENT CONFIRMÉ" : "DEMANDE ENREGISTRÉE"}</div><h2>{confirmation.paid ? "Merci pour votre commande !" : "Votre demande est enregistrée !"}</h2><p>{confirmation.paid ? "Votre paiement PayPal a bien été confirmé." : "Votre sélection a bien été enregistrée, sans paiement."}</p><div className="confirmation-reference">RÉFÉRENCE DE COMMANDE <strong>#{confirmation.id.slice(0, 8).toUpperCase()}</strong></div><div className="confirmation-notice"><Info size={18} /><span>Les produits et licences de cette boutique sont des exemples. Aucune licence ni aucun fichier n’est livré automatiquement.</span></div><a className="button button-primary" href="/">Retour à la boutique <ArrowRight size={16} /></a></div>
        ) : cartProducts.length === 0 ? (
          <div className="checkout-empty"><div className="empty-cart-icon"><ShoppingBag size={27} /></div><h2>Votre panier est encore vide.</h2><p>Découvrez les logiciels et ressources qui feront avancer vos projets.</p><a className="button button-primary" href="/">Découvrir les produits <ArrowRight size={16} /></a></div>
        ) : (
          <div className="checkout-grid">
            <form className="checkout-form-main" onSubmit={handleDemoOrder}>
              <section className="checkout-panel contact-panel"><div className="checkout-panel-heading"><span className="step-number">01</span><div><h2>Vos coordonnées</h2><p>Pour associer votre sélection à votre adresse e-mail.</p></div><Mail size={20} /></div><label htmlFor="customer-email">Adresse e-mail <span>*</span></label><input id="customer-email" type="email" required placeholder="vous@exemple.com" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} /><div className="checkout-field-hint"><LockKeyhole size={13} /> Vos informations restent confidentielles.</div></section>
              <section className="checkout-panel payment-panel"><div className="checkout-panel-heading"><span className="step-number">02</span><div><h2>Mode de paiement</h2><p>Une solution simple et sécurisée pour votre commande.</p></div><ShieldCheck size={21} /></div><div className="payment-method"><span className="payment-radio"><span /></span><span className="payment-method-copy"><strong>PayPal</strong><small>Payez avec votre compte PayPal</small></span><span className="paypal-wordmark"><i>Pay</i><i>Pal</i></span></div><div className="paypal-description"><ShieldCheck size={17} /><span>Vos informations de paiement sont traitées par PayPal, jamais stockées sur Megasoftwear.</span></div>
                <label className="checkout-consent"><input type="checkbox" checked={acknowledged} onChange={(event) => { setAcknowledged(event.target.checked); setError(""); }} /><span>Je comprends que les produits, prix et licences affichés sont des exemples et qu’aucun fichier n’est livré automatiquement.</span></label>
                {!paypalClientId ? <div className="paypal-unconfigured"><Info size={17} /><span><strong>PayPal n’est pas encore activé.</strong> Le propriétaire de la boutique doit configurer son compte avant de recevoir des paiements. Vous pouvez enregistrer une demande sans paiement. <a className="paypal-setup-link" href="/paypal-setup">How to connect PayPal →</a></span></div> : paypalMode === "sandbox" ? <div className="paypal-unconfigured sandbox-notice"><Info size={17} /><span>PayPal est en mode sandbox : utilisez un compte de test PayPal.</span></div> : null}
                {error && <div className="checkout-error" role="alert">{error}</div>}
                {paypalClientId ? <div className="paypal-button-area">{!canPay ? <button type="button" className="paypal-placeholder" disabled><span className="paypal-wordmark"><i>Pay</i><i>Pal</i></span></button> : sdkState === "error" ? <div className="checkout-error">Le service PayPal n’a pas pu être chargé. Réessayez plus tard.</div> : <div ref={paypalContainer} aria-label="Bouton de paiement PayPal" />}{sdkState === "loading" && canPay && <p className="paypal-hint">Chargement de PayPal...</p>}{!canPay && <p className="paypal-hint">Renseignez votre e-mail et confirmez les informations ci-dessus pour continuer.</p>}{busy && <p className="paypal-hint">Confirmation du paiement en cours...</p>}</div> : <button className="button button-primary checkout-demo-button" type="submit" disabled={!canPay || busy}>{busy ? "Enregistrement..." : "Enregistrer une demande sans paiement"} <ArrowRight size={17} /></button>}
              </section>
              <div className="checkout-assurance"><span><LockKeyhole size={15} /> Données protégées</span><span><BadgeCheck size={15} /> Commande transparente</span><span><Sparkles size={15} /> 100% digital</span></div>
            </form>
            <aside className="order-summary"><div className="summary-heading"><div><span>VOTRE SÉLECTION</span><h2>Récapitulatif <small>({cartProducts.length})</small></h2></div><ShoppingBag size={20} /></div><div className="summary-items">{cartProducts.map((product) => <div className="summary-item" key={product.id}><div className="summary-product-image"><ProductArt product={product} compact /></div><div className="summary-item-info"><span>{product.category}</span><strong>{product.name}</strong><small>{product.format}</small></div><div className="summary-item-end"><b>{formatPrice(product.price)}</b><button type="button" onClick={() => setCartIds((current) => current.filter((id) => id !== product.id))} aria-label={`Retirer ${product.name} du panier`}><Trash2 size={15} /></button></div></div>)}</div><div className="summary-totals"><div><span>Sous-total</span><strong>{formatPrice(total)}</strong></div><div><span>Livraison numérique</span><span>À configurer</span></div><div className="summary-grand-total"><span>Total <small>EUR</small></span><strong>{formatPrice(total)}</strong></div></div><div className="summary-note"><Info size={16} /><span>Prix de démonstration. Les licences et leur livraison doivent être configurées avant toute vente réelle.</span></div><a className="summary-continue" href="/"><ArrowLeft size={14} /> Continuer mes achats</a></aside>
          </div>
        )}
      </main>
      <footer className="checkout-footer shell"><span>© {new Date().getFullYear()} Megasoftwear. Les bons outils pour vos idées.</span><span><CreditCard size={14} /> Paiement par PayPal</span><FooterLegal /></footer>
    </div>
  );
}
