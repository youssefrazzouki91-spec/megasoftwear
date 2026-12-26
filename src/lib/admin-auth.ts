import { createHash, timingSafeEqual } from "node:crypto";

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_TOKEN?.trim());
}

export function isAdminRequest(request: Request) {
  const expected = process.env.ADMIN_TOKEN?.trim();
  if (!expected) return false;
  const authorization = request.headers.get("authorization") || "";
  const provided = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!provided) return false;
  const expectedHash = createHash("sha256").update(expected).digest();
  const providedHash = createHash("sha256").update(provided).digest();
  return timingSafeEqual(expectedHash, providedHash);
}
