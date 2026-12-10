import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import {
  ManualPaymentProvider,
  getPaymentProvider,
  providerRefFor,
  type PaymentDeps,
  type PaymentProvider,
} from "@/modules/payments/provider";
import {
  parseWebhookEvent,
  verifyHmacSha256,
} from "@/modules/payments/webhook";
import type { Payment, SubscriptionPlan } from "@/types";

const plan: SubscriptionPlan = {
  id: "plan-n5",
  code: "N5",
  name: "Premium N5",
  price_idr: 149000,
  billing_type: "one_time",
  features: [],
  is_active: true,
};

function fakeDeps(): PaymentDeps & { rows: unknown[] } {
  const rows: unknown[] = [];
  return {
    rows,
    insertPayment: async (row) => {
      rows.push(row);
      return {
        id: "12345678-1234-1234-1234-1234567890ab",
        user_id: row.user_id,
        plan_id: row.plan_id,
        provider: row.provider,
        provider_ref: row.provider_ref,
        amount_idr: row.amount_idr,
        status: "pending",
        paid_at: null,
        created_at: "2026-12-10T00:00:00Z",
      } satisfies Payment;
    },
    setProviderRef: async () => undefined,
  };
}

describe("ManualPaymentProvider", () => {
  it("membuat pembayaran berstatus pending dengan jumlah dari paket", async () => {
    const deps = fakeDeps();
    const provider = new ManualPaymentProvider();
    const created = await provider.createPayment({ userId: "user-1", plan }, deps);
    expect(created.payment.status).toBe("pending");
    expect(created.payment.amount_idr).toBe(149000);
    expect(created.payment.provider).toBe("manual");
    expect(created.payment.provider_ref).toBe(
      providerRefFor("12345678-1234-1234-1234-1234567890ab")
    );
    expect(created.instructions).toContain(created.payment.provider_ref as string);
    expect(created.instructions).toContain("Rp149.000");
  });

  it("provider manual tidak pernah memvalidasi webhook", () => {
    const provider: PaymentProvider = new ManualPaymentProvider();
    expect(provider.verifyWebhookSignature("{}", "apa pun")).toBe(false);
  });

  it("provider tak dikenal melempar error yang jelas", () => {
    expect(() => getPaymentProvider("tidak-ada")).toThrow(/belum terdaftar/);
    expect(getPaymentProvider("manual").name).toBe("manual");
  });
});

describe("verifyHmacSha256", () => {
  const secret = "secret-uji";
  const body = JSON.stringify({ provider_ref: "JDN-ABC", status: "paid" });

  it("menerima tanda tangan yang benar", async () => {
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    await expect(verifyHmacSha256(body, sig, secret)).resolves.toBe(true);
  });

  it("menolak tanda tangan salah / secret salah / kosong", async () => {
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    await expect(verifyHmacSha256(body, sig, "secret-lain")).resolves.toBe(false);
    await expect(verifyHmacSha256(body, "deadbeef", secret)).resolves.toBe(false);
    await expect(verifyHmacSha256(body, null, secret)).resolves.toBe(false);
    await expect(verifyHmacSha256(body, sig, "")).resolves.toBe(false);
  });
});

describe("parseWebhookEvent", () => {
  it("menerima payload valid", () => {
    expect(
      parseWebhookEvent(JSON.stringify({ provider_ref: "JDN-1", status: "paid" }))
    ).toEqual({ providerRef: "JDN-1", status: "paid" });
  });

  it("menolak payload rusak", () => {
    expect(parseWebhookEvent("bukan json")).toBeNull();
    expect(parseWebhookEvent(JSON.stringify({ status: "paid" }))).toBeNull();
    expect(
      parseWebhookEvent(JSON.stringify({ provider_ref: "X", status: "aneh" }))
    ).toBeNull();
  });
});
