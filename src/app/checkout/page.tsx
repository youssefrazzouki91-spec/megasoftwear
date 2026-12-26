import Checkout from "@/components/checkout";
import { getCatalog } from "@/lib/server-catalog";
import { getPayPalConfig } from "@/lib/paypal";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const products = await getCatalog();
  const paypal = getPayPalConfig();
  return <Checkout products={products} paypalClientId={paypal?.clientId ?? ""} paypalMode={paypal?.mode ?? "sandbox"} />;
}
