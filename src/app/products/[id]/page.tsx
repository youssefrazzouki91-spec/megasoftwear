import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/product-details";
import { getProductById, getCatalog } from "@/lib/server-catalog";
import { getPayPalConfig } from "@/lib/paypal";

export const dynamic = "force-dynamic";

type ProductPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Produit introuvable — Megasoftwear" };
  return { title: `${product.name} — Megasoftwear`, description: product.description };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();
  const catalog = await getCatalog();
  const relatedProducts = catalog.filter((item) => item.id !== product.id).sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category)).slice(0, 4);
  const paypal = getPayPalConfig();
  return <ProductDetails product={product} relatedProducts={relatedProducts} paypalConfigured={Boolean(paypal)} paypalMode={paypal?.mode ?? "sandbox"} />;
}
