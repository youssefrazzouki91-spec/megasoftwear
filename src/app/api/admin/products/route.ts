import { eq } from "drizzle-orm";
import { db } from "@/db";
import { productMedia, products } from "@/db/schema";
import { isAdminConfigured, isAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

class InputError extends Error {}

function textValue(form: FormData, key: string, maxLength: number) {
  const value = form.get(key);
  if (typeof value !== "string") return "";
  const cleaned = value.trim();
  if (cleaned.length > maxLength) throw new InputError(`Le champ ${key} est trop long.`);
  return cleaned;
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
}

function moneyValue(value: string, label: string, required = false) {
  if (!value) {
    if (required) throw new InputError(`${label} est obligatoire.`);
    return null;
  }
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) throw new InputError(`${label} doit être un montant valide.`);
  const cents = Math.round(Number(value.replace(",", ".")) * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 100000000) throw new InputError(`${label} est hors limites.`);
  return cents;
}

function detectImageMime(data: Buffer) {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data.length >= 12 && data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  if (!isAdminConfigured()) return Response.json({ error: "Product Studio n’est pas configuré. Ajoutez ADMIN_TOKEN aux variables d’environnement." }, { status: 503 });
  if (!isAdminRequest(request)) return Response.json({ error: "Jeton administrateur invalide." }, { status: 401 });

  try {
    const form = await request.formData();
    const editingId = textValue(form, "id", 100);
    const name = textValue(form, "name", 120);
    const category = textValue(form, "category", 50);
    const description = textValue(form, "description", 500);
    const longDescription = textValue(form, "longDescription", 5000);
    const format = textValue(form, "format", 100);
    const version = textValue(form, "version", 80);
    const licenseType = textValue(form, "licenseType", 120);
    const platform = textValue(form, "platform", 120);
    const rawSlug = editingId || textValue(form, "slug", 100) || slugify(name);
    const id = slugify(rawSlug);
    const price = moneyValue(textValue(form, "price", 30), "Le prix", true)!;
    const compareAtPrice = moneyValue(textValue(form, "compareAtPrice", 30), "L’ancien prix");
    const features = textValue(form, "features", 1600).split("\n").map((feature) => feature.trim()).filter(Boolean);

    if (name.length < 2 || category.length < 2 || description.length < 10) throw new InputError("Renseignez un nom, une catégorie et une description valide.");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 100) throw new InputError("L’URL du produit doit contenir uniquement des lettres minuscules, chiffres et tirets.");
    if (features.length > 8 || features.some((feature) => feature.length > 160)) throw new InputError("Ajoutez au maximum 8 caractéristiques de 160 caractères chacune.");
    if (compareAtPrice !== null && compareAtPrice <= price) throw new InputError("L’ancien prix doit être supérieur au prix actuel.");

    const image = form.get("image");
    let upload: { data: Buffer; mimeType: string; fileName: string } | null = null;
    if (image && typeof image !== "string" && image.size > 0) {
      if (image.size > MAX_IMAGE_BYTES) throw new InputError("L’image ne doit pas dépasser 5 Mo.");
      const data = Buffer.from(await image.arrayBuffer());
      const mimeType = detectImageMime(data);
      if (!mimeType) throw new InputError("Formats acceptés : JPG, PNG ou WebP. Le contenu du fichier doit correspondre à son format.");
      upload = { data, mimeType, fileName: image.name.slice(0, 180) || "product-cover" };
    }
    if (!editingId && !upload) throw new InputError("Ajoutez une image JPG, PNG ou WebP pour créer le produit.");

    const existing = editingId ? (await db.select().from(products).where(eq(products.id, editingId)).limit(1))[0] : null;
    if (editingId && !existing) return Response.json({ error: "Produit introuvable." }, { status: 404 });
    if (!editingId) {
      const duplicate = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
      if (duplicate.length) return Response.json({ error: "Cette URL existe déjà. Choisissez-en une autre." }, { status: 409 });
    }

    const savedId = await db.transaction(async (transaction) => {
      let image = existing?.image ?? "/images/product-web.jpg";
      let mediaId = existing?.mediaId ?? null;
      if (upload) {
        const [media] = await transaction.insert(productMedia).values({ fileName: upload.fileName, mimeType: upload.mimeType, size: upload.data.length, data: upload.data }).returning({ id: productMedia.id });
        mediaId = media.id;
        image = `/api/media/${media.id}`;
      }
      const values = {
        name,
        category,
        description,
        longDescription: longDescription || `${description} Les conditions de licence et de livraison doivent être confirmées avant la vente.`,
        price,
        compareAtPrice,
        image,
        mediaId,
        format: format || "Produit digital",
        version: version || "Version à confirmer",
        licenseType: licenseType || "Licence à confirmer",
        platform: platform || "Compatibilité à confirmer",
        features: features.length ? features : ["Fiche produit personnalisable", "Visuel et informations éditables", "Conditions de licence à confirmer"],
        requirements: { "Plateforme": platform || "À confirmer", "Licence": licenseType || "À confirmer", "Livraison": "À configurer avant la vente" },
      };
      if (existing) {
        await transaction.update(products).set(values).where(eq(products.id, existing.id));
        if (upload && existing.mediaId && existing.mediaId !== mediaId) await transaction.delete(productMedia).where(eq(productMedia.id, existing.mediaId));
        return existing.id;
      }
      await transaction.insert(products).values({ id, ...values, badge: "NOUVEAU", rating: "", reviews: 0, sortOrder: -1000 });
      return id;
    });

    return Response.json({ id: savedId, url: `/products/${savedId}` }, { status: existing ? 200 : 201 });
  } catch (error) {
    if (error instanceof InputError) return Response.json({ error: error.message }, { status: 400 });
    console.error("Unable to save product", error);
    return Response.json({ error: "Impossible d’enregistrer le produit. Vérifiez le formulaire et réessayez." }, { status: 500 });
  }
}
