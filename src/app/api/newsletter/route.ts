import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Veuillez saisir une adresse e-mail valide." }, { status: 400 });
    }
    await db.insert(newsletterSubscribers).values({ email }).onConflictDoNothing();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Unable to subscribe", error);
    return Response.json({ error: "Une erreur est survenue. Réessayez dans un instant." }, { status: 500 });
  }
}
