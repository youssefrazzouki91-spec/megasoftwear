import { cache } from "react";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { seedProducts, type Product } from "@/lib/catalog";

export const getCatalog = cache(async (): Promise<Product[]> => {
  try {
    await db.insert(products).values(seedProducts).onConflictDoUpdate({
      target: products.id,
      set: {
        image: sql`case when ${products.mediaId} is null and ${products.image} like '/images/products/%' then excluded.image else ${products.image} end`,
        longDescription: sql`coalesce(${products.longDescription}, excluded.long_description)`,
        features: sql`coalesce(${products.features}, excluded.features)`,
        version: sql`coalesce(${products.version}, excluded.version)`,
        licenseType: sql`coalesce(${products.licenseType}, excluded.license_type)`,
        platform: sql`coalesce(${products.platform}, excluded.platform)`,
        requirements: sql`coalesce(${products.requirements}, excluded.requirements)`,
      },
    });
    return await db.select().from(products).orderBy(asc(products.sortOrder));
  } catch (error) {
    console.error("Unable to load the catalog from the database", error);
    return seedProducts;
  }
});

export const getProductById = cache(async (id: string): Promise<Product | null> => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 100) return null;
  try {
    await getCatalog();
    const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return product ?? null;
  } catch (error) {
    console.error("Unable to load product", error);
    return seedProducts.find((product) => product.id === id) ?? null;
  }
});
