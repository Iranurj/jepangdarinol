/**
 * Verifikasi tanda tangan webhook generik (HMAC-SHA256 hex).
 * Dipakai route webhook untuk provider nyata di masa depan: provider
 * mengirim header tanda tangan HMAC dari raw body dengan secret bersama
 * (env PAYMENT_WEBHOOK_SECRET). Tanpa secret / tanda tangan → tidak valid.
 *
 * Memakai WebCrypto (bukan node:crypto) agar jalan di Node DAN di edge
 * runtime Cloudflare tanpa perubahan kode.
 */
export async function verifyHmacSha256(
  rawBody: string,
  signatureHex: string | null,
  secret: string
): Promise<boolean> {
  if (!signatureHex || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
  const expected = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (expected.length !== signatureHex.length) return false;
  // Perbandingan waktu-konstan atas string hex.
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signatureHex.charCodeAt(i);
  }
  return diff === 0;
}

export interface WebhookEvent {
  providerRef: string;
  status: "paid" | "failed" | "expired" | "refunded";
}

/** Parse payload webhook generik { provider_ref, status } secara ketat. */
export function parseWebhookEvent(rawBody: string): WebhookEvent | null {
  try {
    const data = JSON.parse(rawBody) as Record<string, unknown>;
    const providerRef = data.provider_ref;
    const status = data.status;
    if (typeof providerRef !== "string" || providerRef.length === 0) return null;
    if (
      status !== "paid" &&
      status !== "failed" &&
      status !== "expired" &&
      status !== "refunded"
    ) {
      return null;
    }
    return { providerRef, status };
  } catch {
    return null;
  }
}
