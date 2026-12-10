import type { SupabaseClient } from "@supabase/supabase-js";
import type { Payment, Subscription, SubscriptionPlan } from "@/types";

/** Akses data paket, pembayaran, dan langganan. */

export async function listActivePlans(
  supabase: SupabaseClient
): Promise<SubscriptionPlan[]> {
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("id, code, name, price_idr, billing_type, features, is_active")
    .eq("is_active", true)
    .order("price_idr");
  if (error) throw new Error(`Gagal membaca paket: ${error.message}`);
  return ((data as SubscriptionPlan[]) ?? []).map((p) => ({
    ...p,
    features: Array.isArray(p.features) ? p.features : [],
  }));
}

export async function getPlanById(
  supabase: SupabaseClient,
  planId: string
): Promise<SubscriptionPlan | null> {
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("id, code, name, price_idr, billing_type, features, is_active")
    .eq("id", planId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca paket: ${error.message}`);
  return (data as SubscriptionPlan | null) ?? null;
}

export async function getActiveSubscriptions(
  supabase: SupabaseClient,
  userId: string
): Promise<Subscription[]> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("subscriptions")
    .select("id, user_id, plan_id, payment_id, status, starts_at, expires_at")
    .eq("user_id", userId)
    .eq("status", "active")
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order("starts_at", { ascending: false });
  if (error) throw new Error(`Gagal membaca langganan: ${error.message}`);
  return (data as Subscription[]) ?? [];
}

/** Kode paket yang sedang aktif untuk pengguna (mis. N5, N4, BUNDEL). */
export async function getActivePlanCodes(
  supabase: SupabaseClient,
  userId: string
): Promise<string[]> {
  const subs = await getActiveSubscriptions(supabase, userId);
  if (subs.length === 0) return [];
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("id, code")
    .in(
      "id",
      subs.map((s) => s.plan_id)
    );
  if (error) throw new Error(`Gagal membaca paket aktif: ${error.message}`);
  return ((data as { code: string }[]) ?? []).map((p) => p.code);
}

export async function listUserPayments(
  supabase: SupabaseClient,
  userId: string
): Promise<Payment[]> {
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, user_id, plan_id, provider, provider_ref, amount_idr, status, paid_at, created_at"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Gagal membaca riwayat pembayaran: ${error.message}`);
  return (data as Payment[]) ?? [];
}

export interface PaymentWithRelations extends Payment {
  plan_name: string | null;
  user_name: string | null;
}

export async function listAllPayments(
  supabase: SupabaseClient,
  limit = 100
): Promise<PaymentWithRelations[]> {
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, user_id, plan_id, provider, provider_ref, amount_idr, status, paid_at, created_at, subscription_plans(name), profiles(display_name)"
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Gagal membaca pembayaran: ${error.message}`);
  type Row = Payment & {
    subscription_plans?: { name: string } | { name: string }[] | null;
    profiles?: { display_name: string | null } | { display_name: string | null }[] | null;
  };
  const rows = (data as unknown as Row[]) ?? [];
  const first = <T,>(v: T | T[] | null | undefined): T | null =>
    Array.isArray(v) ? v[0] ?? null : v ?? null;
  return rows.map((row) => ({
    ...row,
    plan_name: first(row.subscription_plans)?.name ?? null,
    user_name: first(row.profiles)?.display_name ?? null,
  }));
}

export async function getPaymentById(
  supabase: SupabaseClient,
  paymentId: string
): Promise<Payment | null> {
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, user_id, plan_id, provider, provider_ref, amount_idr, status, paid_at, created_at"
    )
    .eq("id", paymentId)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca pembayaran: ${error.message}`);
  return (data as Payment | null) ?? null;
}

export async function createPaymentRecord(
  supabase: SupabaseClient,
  input: {
    userId: string;
    planId: string;
    provider: string;
    providerRef: string | null;
    amountIdr: number;
  }
): Promise<Payment> {
  const { data, error } = await supabase
    .from("payments")
    .insert({
      user_id: input.userId,
      plan_id: input.planId,
      provider: input.provider,
      provider_ref: input.providerRef,
      amount_idr: input.amountIdr,
      status: "pending",
    })
    .select(
      "id, user_id, plan_id, provider, provider_ref, amount_idr, status, paid_at, created_at"
    )
    .single();
  if (error) throw new Error(`Gagal membuat pembayaran: ${error.message}`);
  return data as Payment;
}

export async function setPaymentProviderRef(
  supabase: SupabaseClient,
  paymentId: string,
  providerRef: string
): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({ provider_ref: providerRef })
    .eq("id", paymentId);
  if (error) throw new Error(`Gagal menyimpan referensi pembayaran: ${error.message}`);
}

export async function getPaymentByProviderRef(
  supabase: SupabaseClient,
  providerRef: string
): Promise<Payment | null> {
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, user_id, plan_id, provider, provider_ref, amount_idr, status, paid_at, created_at"
    )
    .eq("provider_ref", providerRef)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca pembayaran: ${error.message}`);
  return (data as Payment | null) ?? null;
}

export async function markPaymentPaid(
  supabase: SupabaseClient,
  paymentId: string
): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", paymentId);
  if (error) throw new Error(`Gagal menandai pembayaran lunas: ${error.message}`);
}

export async function setPaymentStatus(
  supabase: SupabaseClient,
  paymentId: string,
  status: Payment["status"]
): Promise<void> {
  const { error } = await supabase
    .from("payments")
    .update({ status })
    .eq("id", paymentId);
  if (error) throw new Error(`Gagal mengubah status pembayaran: ${error.message}`);
}

export async function createSubscriptionForPayment(
  supabase: SupabaseClient,
  input: { userId: string; planId: string; paymentId: string }
): Promise<void> {
  const { error } = await supabase.from("subscriptions").insert({
    user_id: input.userId,
    plan_id: input.planId,
    payment_id: input.paymentId,
    status: "active",
    expires_at: null, // paket sekali bayar: akses tanpa tanggal kedaluwarsa
  });
  if (error) throw new Error(`Gagal mengaktifkan langganan: ${error.message}`);
}

export async function countActiveSubscriptions(
  supabase: SupabaseClient
): Promise<number> {
  const { count, error } = await supabase
    .from("subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");
  if (error) throw new Error(`Gagal menghitung langganan: ${error.message}`);
  return count ?? 0;
}
