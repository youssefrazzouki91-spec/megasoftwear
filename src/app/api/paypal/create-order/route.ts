import { inArray, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { getPayPalConfig, paypalRequest } from "@/lib/paypal";

export const runtime = "nodejs";

type PayPalOrder = { id?: string };

export async function POST(request: Request) {
  if (!getPayPalConfig()) return Response.json({ error: "Le paiement PayPal n’est pas encore configuré." }, { status: 503 });

  let localOrderId: string | undefined;
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const ids = Array.isArray(body?.productIds) ? body.productIds : [];
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || ids.length === 0 || ids.length > 50 || ids.some((id: unknown) => typeof id !== "string" || id.length > 100)) {
      return Response.json({ error: "Vérifiez votre adresse e-mail et votre panier." }, { status: 400 });
    }

    const uniqueIds = Array.from(new Set(ids as string[]));
    const selected = await db.select().from(products).where(inArray(products.id, uniqueIds));
    if (selected.length !== uniqueIds.length) return Response.json({ error: "Un produit de votre panier n’est plus disponible." }, { status: 400 });
    const items = selected.map((product) => ({ productId: product.id, name: product.name, price: product.price }));
    const totalCents = items.reduce((total, item) => total + item.price, 0);
    if (totalCents <= 0) return Response.json({ error: "Le montant de votre commande est invalide." }, { status: 400 });

    const [order] = await db.insert(orders).values({ email, items, totalCents, status: "creating" }).returning({ id: orders.id });
    localOrderId = order.id;
    const amount = (totalCents / 100).toFixed(2);
    const paypalOrder = await paypalRequest<PayPalOrder>("/v2/checkout/orders", {
      method: "POST",
      requestId: order.id,
      body: {
        intent: "CAPTURE",
        purchase_units: [{
          reference_id: order.id,
          custom_id: order.id,
          amount: { currency_code: "EUR", value: amount, breakdown: { item_total: { currency_code: "EUR", value: amount } } },
          items: selected.map((product) => ({ name: product.name, quantity: "1", category: "DIGITAL_GOODS", unit_amount: { currency_code: "EUR", value: (product.price / 100).toFixed(2) } })),
        }],
      },
    });
    if (!paypalOrder.id || !/^[A-Z0-9]{1,36}$/.test(paypalOrder.id)) throw new Error("Invalid PayPal order response");
    await db.update(orders).set({ paypalOrderId: paypalOrder.id, status: "pending" }).where(eq(orders.id, order.id));
    return Response.json({ id: paypalOrder.id });
  } catch (error) {
    console.error("Unable to create PayPal order", error);
    if (localOrderId) await db.update(orders).set({ status: "failed" }).where(eq(orders.id, localOrderId)).catch(() => undefined);
    return Response.json({ error: "Impossible de démarrer le paiement PayPal. Réessayez dans un instant." }, { status: 502 });
  }
}
