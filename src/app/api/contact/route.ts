import { db } from "@/db";
import { contactMessages } from "@/db/schema";

export const runtime = "nodejs";

const allowedSubjects = new Set(["Question produit", "Commande et paiement", "Livraison et accès", "Remboursement", "Signalement de licence", "Autre"]);

function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength + 1) : "";
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    if (clean(body.website, 200)) return Response.json({ error: "Requête invalide." }, { status: 400 });

    const name = clean(body.name, 100);
    const email = clean(body.email, 254).toLowerCase();
    const subject = clean(body.subject, 120);
    const orderReference = clean(body.orderReference, 100);
    const message = clean(body.message, 3000);
    const privacyAccepted = body.privacyAccepted === true;

    if (name.length < 2 || name.length > 100) return Response.json({ error: "Veuillez indiquer votre nom (2 à 100 caractères)." }, { status: 400 });
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Veuillez saisir une adresse e-mail valide." }, { status: 400 });
    if (!allowedSubjects.has(subject)) return Response.json({ error: "Veuillez choisir un sujet valide." }, { status: 400 });
    if (orderReference && !/^[a-zA-Z0-9-]{1,100}$/.test(orderReference)) return Response.json({ error: "La référence de commande contient des caractères invalides." }, { status: 400 });
    if (message.length < 20 || message.length > 3000) return Response.json({ error: "Votre message doit contenir entre 20 et 3 000 caractères." }, { status: 400 });
    if (!privacyAccepted) return Response.json({ error: "Vous devez accepter la politique de confidentialité pour envoyer votre message." }, { status: 400 });

    const [saved] = await db.insert(contactMessages).values({
      name,
      email,
      subject,
      orderReference: orderReference || null,
      message,
      privacyAcceptedAt: new Date(),
    }).returning({ id: contactMessages.id });

    return Response.json({ id: saved.id, reference: saved.id.slice(0, 8).toUpperCase() }, { status: 201 });
  } catch (error) {
    console.error("Unable to save contact message", error);
    return Response.json({ error: "Impossible d’enregistrer votre message. Réessayez dans un instant." }, { status: 500 });
  }
}
