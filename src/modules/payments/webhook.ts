import { createHmac, timingSafeEqual } from "crypto";

/**
 * Verifikasi tanda tangan webhook generik (HMAC-SHA256 hex).
 * Dipakai route webhook untuk provider nyata di masa depan: provider
 * mengirim header tanda tangan HMAC dari raw body dengan secret bersama
 * (env PAYMENT_WEBHOOK_SECRET). Tanpa secret / tanda tangan → tidak valid.
 */
export function verifyHmacSha256(
  rawBody: string,
  signatureHex: string | null,
  secret: string
): boolean {
  if (!signatureHex || !secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const givenBuf = Buffer.from(signatureHex, "utf8");
  if (expectedBuf.length !== givenBuf.length) return false;
  return timingSafeEqual(expectedBuf, givenBuf);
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
