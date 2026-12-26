import { eq } from "drizzle-orm";
import { db } from "@/db";
import { productMedia } from "@/db/schema";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return Response.json({ error: "Image introuvable." }, { status: 404 });
  }
  try {
    const [media] = await db.select().from(productMedia).where(eq(productMedia.id, id)).limit(1);
    if (!media) return Response.json({ error: "Image introuvable." }, { status: 404 });
    const body = Uint8Array.from(media.data).buffer;
    return new Response(body, {
      headers: {
        "Content-Type": media.mimeType,
        "Content-Length": String(media.size),
        "Content-Disposition": "inline",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Unable to read product media", error);
    return Response.json({ error: "Image temporairement indisponible." }, { status: 500 });
  }
}
