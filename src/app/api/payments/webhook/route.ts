import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import {
  parseWebhookEvent,
  verifyHmacSha256,
} from "@/modules/payments/webhook";
import {
  createSubscriptionForPayment,
  getPaymentByProviderRef,
  markPaymentPaid,
  setPaymentStatus,
} from "@/repositories/subscription-repository";

export const runtime = "edge";

/**
 * Webhook pembayaran generik (HMAC-SHA256).
 *
 * STATUS: kerangka aktif bersyarat — endpoint hanya memproses bila
 * PAYMENT_WEBHOOK_SECRET diisi DAN provider nyata mengirim event dengan
 * tanda tangan valid. Belum ada provider nyata yang terhubung; itu
 * langkah rilis (lihat docs/deployment/DEPLOYMENT.md). Provider manual
 * tidak memakai webhook ini.
 *
 * Keamanan: raw body diverifikasi dulu; event "paid" hanya diproses
 * untuk pembayaran berstatus pending (idempotent — pengiriman ulang
 * webhook yang sama tidak membuat langganan ganda karena subscription
 * dibuat sekali per payment dan status berubah dari pending).
 */
export async function POST(request: NextRequest) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || !isAdminClientConfigured()) {
    return NextResponse.json(
      {
        error:
          "Webhook belum diaktifkan: PAYMENT_WEBHOOK_SECRET / SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.",
      },
      { status: 501 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");
  if (!(await verifyHmacSha256(rawBody, signature, secret))) {
    return NextResponse.json({ error: "Tanda tangan tidak valid." }, { status: 401 });
  }

  const event = parseWebhookEvent(rawBody);
  if (!event) {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const adminDb = createAdminClient();
  const payment = await getPaymentByProviderRef(adminDb, event.providerRef);
  if (!payment) {
    return NextResponse.json({ error: "Pembayaran tidak ditemukan." }, { status: 404 });
  }

  if (payment.status !== "pending") {
    // Idempotent: status akhir tidak diproses ulang.
    return NextResponse.json({ ok: true, note: "sudah diproses" });
  }

  if (event.status === "paid") {
    await markPaymentPaid(adminDb, payment.id);
    await createSubscriptionForPayment(adminDb, {
      userId: payment.user_id,
      planId: payment.plan_id,
      paymentId: payment.id,
    });
  } else {
    await setPaymentStatus(adminDb, payment.id, event.status);
  }

  return NextResponse.json({ ok: true });
}
