import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { getPayPalConfig, paypalRequest } from "@/lib/paypal";

export const runtime = "nodejs";

type PayPalCapture = {
  status?: string;
  purchase_units?: Array<{
    reference_id?: string;
    payments?: { captures?: Array<{ id?: string; status?: string; amount?: { currency_code?: string; value?: string } }> };
  }>;
};

export async function POST(request: Request) {
  if (!getPayPalConfig()) return Response.json({ error: "Le paiement PayPal n’est pas encore configuré." }, { status: 503 });
  try {
    const body = await request.json();
    const paypalOrderId = typeof body?.orderId === "string" ? body.orderId : "";
    if (!/^[A-Z0-9]{1,36}$/.test(paypalOrderId)) return Response.json({ error: "Référence PayPal invalide." }, { status: 400 });
    const [order] = await db.select().from(orders).where(eq(orders.paypalOrderId, paypalOrderId)).limit(1);
    if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });
    if (order.status === "paid") return Response.json({ id: order.id, status: "paid" });
    if (order.status !== "pending") return Response.json({ error: "Cette commande ne peut pas être payée." }, { status: 409 });

    const result = await paypalRequest<PayPalCapture>(`/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
      method: "POST",
      body: {},
      requestId: `cap-${order.id.replace(/-/g, "")}`,
    });
    const unit = result.purchase_units?.[0];
    const capture = unit?.payments?.captures?.[0];
    const expectedAmount = (order.totalCents / 100).toFixed(2);
    if (result.status !== "COMPLETED" || capture?.status !== "COMPLETED" || unit?.reference_id !== order.id || capture.amount?.currency_code !== "EUR" || capture.amount?.value !== expectedAmount || !capture.id) {
      console.error("PayPal capture did not match the local order", order.id);
      return Response.json({ error: "Le paiement n’a pas pu être confirmé. Contactez la boutique avec votre référence PayPal." }, { status: 409 });
    }
    await db.update(orders).set({ status: "paid", paypalCaptureId: capture.id, paidAt: new Date() }).where(eq(orders.id, order.id));
    return Response.json({ id: order.id, status: "paid" });
  } catch (error) {
    console.error("Unable to capture PayPal order", error);
    return Response.json({ error: "Impossible de confirmer le paiement PayPal. Réessayez dans un instant." }, { status: 502 });
  }
}
