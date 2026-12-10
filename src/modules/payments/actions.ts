"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/services/auth-service";
import {
  createPaymentRecord,
  getActiveSubscriptions,
  getPlanById,
  setPaymentProviderRef,
} from "@/repositories/subscription-repository";
import { getPaymentProvider } from "@/modules/payments/provider";

export interface PurchaseResult {
  error?: string;
  paymentId?: string;
  providerRef?: string;
  instructions?: string;
}

/**
 * Buat pesanan pembayaran untuk sebuah paket (status pending).
 * Penulisan memakai klien service role karena RLS melarang klien biasa
 * menulis tabel payments — identitas pembeli diverifikasi dari sesi.
 */
export async function purchasePlanAction(planId: string): Promise<PurchaseResult> {
  if (!isSupabaseConfigured()) {
    return { error: "Backend belum dikonfigurasi di lingkungan ini." };
  }
  const current = await getCurrentUser();
  if (!current) return { error: "Kamu harus masuk dulu untuk membeli paket." };
  if (!isAdminClientConfigured()) {
    return {
      error:
        "Pembelian belum aktif: SUPABASE_SERVICE_ROLE_KEY belum diisi di env server.",
    };
  }

  const adminDb = createAdminClient();
  const plan = await getPlanById(adminDb, planId);
  if (!plan || !plan.is_active) return { error: "Paket tidak ditemukan atau tidak aktif." };
  if (plan.price_idr <= 0) {
    return { error: "Paket gratis tidak perlu dibeli; materinya langsung terbuka." };
  }

  const active = await getActiveSubscriptions(adminDb, current.user.id);
  if (active.some((s) => s.plan_id === plan.id)) {
    return { error: "Paket ini sudah aktif di akunmu." };
  }

  const provider = getPaymentProvider("manual");
  try {
    const created = await provider.createPayment(
      { userId: current.user.id, plan },
      {
        insertPayment: (row) =>
          createPaymentRecord(adminDb, {
            userId: row.user_id,
            planId: row.plan_id,
            provider: row.provider,
            providerRef: row.provider_ref,
            amountIdr: row.amount_idr,
          }),
        setProviderRef: (id, ref) => setPaymentProviderRef(adminDb, id, ref),
      }
    );
    revalidatePath("/student/subscription");
    return {
      paymentId: created.payment.id,
      providerRef: created.payment.provider_ref ?? undefined,
      instructions: created.instructions,
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Gagal membuat pesanan pembayaran.",
    };
  }
}
