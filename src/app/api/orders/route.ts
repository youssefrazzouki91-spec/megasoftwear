import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { inArray } from "drizzle-orm";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const ids = Array.isArray(body?.productIds) ? body.productIds : [];
    const validEmail = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!validEmail || ids.length === 0 || ids.length > 50 || ids.some((id: unknown) => typeof id !== "string")) {
      return Response.json({ error: "Vérifiez votre adresse e-mail et votre panier." }, { status: 400 });
    }

    const uniqueIds = Array.from(new Set(ids as string[]));
    const selectedProducts = await db.select().from(products).where(inArray(products.id, uniqueIds));
    if (selectedProducts.length !== uniqueIds.length) {
      return Response.json({ error: "Un produit de votre panier n’est plus disponible." }, { status: 400 });
    }

    const items = selectedProducts.map((product) => ({
      productId: product.id,
      name: product.name,
      price: product.price,
    }));
    const totalCents = items.reduce((total, item) => total + item.price, 0);
    const [order] = await db.insert(orders).values({ email, items, totalCents }).returning({ id: orders.id });

    return Response.json({ id: order.id, totalCents }, { status: 201 });
  } catch (error) {
    console.error("Unable to create order", error);
    return Response.json({ error: "Impossible d’enregistrer la commande. Réessayez dans un instant." }, { status: 500 });
  }
}
