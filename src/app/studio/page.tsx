import type { Metadata } from "next";
import ProductStudio from "@/components/product-studio";
import { isAdminConfigured } from "@/lib/admin-auth";
import { getCatalog } from "@/lib/server-catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Product Studio — Megasoftwear", description: "Créer et modifier les fiches produits Megasoftwear.", robots: { index: false, follow: false } };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const [{ product }, products] = await Promise.all([searchParams, getCatalog()]);
  const initialProductId = product && products.some((item) => item.id === product) ? product : "";
  return <ProductStudio products={products} configured={isAdminConfigured()} initialProductId={initialProductId} />;
}
