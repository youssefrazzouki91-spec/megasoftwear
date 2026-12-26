"use client";

import { ArrowRight, CheckCircle2, Loader2, LockKeyhole, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

const initialForm = { name: "", email: "", subject: "Question produit", orderReference: "", message: "", website: "" };

export default function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  function update(key: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    if (status === "error") { setStatus("idle"); setError(""); }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!privacyAccepted) { setStatus("error"); setError("Veuillez accepter la politique de confidentialité."); return; }
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, privacyAccepted }),
      });
      const data = await response.json();
      if (!response.ok || !data.reference) throw new Error(data.error || "Impossible d’envoyer votre message.");
      setReference(data.reference);
      setForm(initialForm);
      setPrivacyAccepted(false);
      setStatus("idle");
    } catch (submitError) {
      setStatus("error");
      setError(submitError instanceof Error ? submitError.message : "Une erreur est survenue.");
    }
  }

  if (reference) {
    return (
      <div className="contact-success" role="status"><span className="contact-success-icon"><CheckCircle2 size={29} /></span><div className="section-kicker"><span /> MESSAGE ENREGISTRÉ</div><h2>Merci pour votre message.</h2><p>Votre demande a bien été enregistrée. Conservez cette référence pour vos échanges avec le support.</p><div className="contact-reference">VOTRE RÉFÉRENCE<strong>#{reference}</strong></div><p className="contact-success-note">Aucun e-mail de confirmation n’est envoyé dans la version actuelle. La confirmation ci-dessus fait foi de l’enregistrement.</p><button className="button button-outline" onClick={() => setReference("")}>Envoyer un autre message <ArrowRight size={15} /></button></div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form-heading"><span><Send size={20} /></span><div><h2>Écrivez-nous</h2><p>Les champs marqués d’un * sont obligatoires.</p></div></div>
      <div className="contact-form-grid">
        <label>Votre nom *<input required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Votre nom et prénom" /></label>
        <label>Adresse e-mail *<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="vous@exemple.com" /></label>
        <label>Sujet *<select value={form.subject} onChange={(event) => update("subject", event.target.value)}><option>Question produit</option><option>Commande et paiement</option><option>Livraison et accès</option><option>Remboursement</option><option>Signalement de licence</option><option>Autre</option></select></label>
        <label>Référence de commande <small>Facultatif</small><input maxLength={100} pattern="[a-zA-Z0-9-]+" value={form.orderReference} onChange={(event) => update("orderReference", event.target.value)} placeholder="Ex. A1B2C3D4" /></label>
        <label className="contact-message-field">Votre message *<textarea required minLength={20} maxLength={3000} rows={7} value={form.message} onChange={(event) => update("message", event.target.value)} placeholder="Décrivez votre demande avec le plus de détails utiles…" /><span className="contact-character-count">{form.message.length} / 3 000</span></label>
      </div>
      <div className="contact-honeypot" aria-hidden="true"><label>Ne pas remplir<input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update("website", event.target.value)} /></label></div>
      <div className="contact-consent"><input id="contact-privacy" type="checkbox" checked={privacyAccepted} onChange={(event) => { setPrivacyAccepted(event.target.checked); if (status === "error") { setStatus("idle"); setError(""); } }} /><label htmlFor="contact-privacy">J’accepte que mes informations soient utilisées pour traiter ma demande, conformément à la <a href="/privacy-policy">politique de confidentialité</a>. *</label></div>
      {error && <div className="checkout-error contact-form-error" role="alert">{error}</div>}
      <div className="contact-submit-row"><p><LockKeyhole size={14} /> Ne partagez jamais de mot de passe ou de coordonnées bancaires.</p><button className="button button-primary" type="submit" disabled={status === "submitting"}>{status === "submitting" ? <Loader2 className="spin" size={16} /> : <Send size={16} />}{status === "submitting" ? "Enregistrement..." : "Envoyer ma demande"}<ArrowRight size={16} /></button></div>
    </form>
  );
}
