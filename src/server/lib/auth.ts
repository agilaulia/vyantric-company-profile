import { createHash, timingSafeEqual } from "node:crypto";
import { unauthorized } from "./errors";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Constant-time comparison (hashing first makes both buffers the same length). */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function hasValidApiKey(headers: Headers, expected = process.env.ADMIN_API_KEY): boolean {
  const provided = headers.get("x-api-key");
  if (!provided || !expected) return false;
  return safeEqual(provided, expected);
}

/** Throws 401 unless the request carries the configured admin key. */
export function requireApiKey(headers: Headers): void {
  if (!hasValidApiKey(headers)) throw unauthorized();
}
