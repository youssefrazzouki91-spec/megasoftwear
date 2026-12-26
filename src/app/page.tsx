import { getCatalog } from "@/lib/server-catalog";
import Storefront from "@/components/storefront";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCatalog();
  return <Storefront products={catalog} />;
}
