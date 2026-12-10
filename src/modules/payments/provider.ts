import { formatRupiah } from "@/config/site";
import type { Payment, SubscriptionPlan } from "@/types";

/**
 * Adapter pembayaran. Provider baru (gerbang pembayaran Indonesia)
 * didaftarkan di getPaymentProvider tanpa mengubah pemanggil.
 *
 * ATURAN KERAS: tidak ada provider yang boleh menganggap pembayaran
 * berhasil dari sisi klien. Status paid hanya lahir dari (a) konfirmasi
 * admin setelah verifikasi bukti, atau (b) webhook bertanda tangan valid.
 */

export interface PaymentInsertRow {
  user_id: string;
  plan_id: string;
  provider: string;
  provider_ref: string | null;
  amount_idr: number;
}

export interface PaymentDeps {
  insertPayment: (row: PaymentInsertRow) => Promise<Payment>;
  setProviderRef: (paymentId: string, providerRef: string) => Promise<void>;
}

export interface CreatePaymentInput {
  userId: string;
  plan: SubscriptionPlan;
}

export interface CreatedPayment {
  payment: Payment;
  instructions: string;
}

export interface PaymentProvider {
  readonly name: string;
  createPayment(
    input: CreatePaymentInput,
    deps: PaymentDeps
  ): Promise<CreatedPayment>;
  /** Provider tanpa webhook (manual) selalu mengembalikan false. */
  verifyWebhookSignature(rawBody: string, signature: string | null): boolean;
}

/** Kode referensi pembayaran manual, diturunkan dari ID pembayaran. */
export function providerRefFor(paymentId: string): string {
  return `JDN-${paymentId.replace(/-/g, "").slice(0, 10).toUpperCase()}`;
}

export function manualInstructions(
  planName: string,
  amountIdr: number,
  providerRef: string
): string {
  return [
    `Transfer ${formatRupiah(amountIdr)} untuk paket ${planName}.`,
    `Cantumkan kode referensi ${providerRef} pada berita transfer.`,
    "Kirim bukti transfer ke admin; paket aktif setelah admin memverifikasi pembayaran (maksimal 1×24 jam).",
    "Jangan anggap paket aktif sebelum status pembayaran berubah menjadi Lunas di halaman Langganan Saya.",
  ].join(" ");
}

/** Provider transfer manual — pembayaran dibuat berstatus pending. */
export class ManualPaymentProvider implements PaymentProvider {
  readonly name = "manual";

  async createPayment(
    input: CreatePaymentInput,
    deps: PaymentDeps
  ): Promise<CreatedPayment> {
    const payment = await deps.insertPayment({
      user_id: input.userId,
      plan_id: input.plan.id,
      provider: this.name,
      provider_ref: null,
      amount_idr: input.plan.price_idr,
    });
    const ref = providerRefFor(payment.id);
    await deps.setProviderRef(payment.id, ref);
    return {
      payment: { ...payment, provider_ref: ref },
      instructions: manualInstructions(input.plan.name, input.plan.price_idr, ref),
    };
  }

  verifyWebhookSignature(): boolean {
    // Provider manual tidak memiliki webhook; keberhasilan hanya lewat
    // konfirmasi admin (lihat modules/admin/actions.ts).
    return false;
  }
}

const PROVIDERS: Record<string, PaymentProvider> = {
  manual: new ManualPaymentProvider(),
};

export function getPaymentProvider(name = "manual"): PaymentProvider {
  const provider = PROVIDERS[name];
  if (!provider) {
    throw new Error(
      `Provider pembayaran "${name}" belum terdaftar. Daftarkan adapter-nya di src/modules/payments/provider.ts.`
    );
  }
  return provider;
}

export function listPaymentProviderNames(): string[] {
  return Object.keys(PROVIDERS);
}
