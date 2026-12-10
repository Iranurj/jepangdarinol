import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import {
  getActiveSubscriptions,
  listActivePlans,
  listUserPayments,
} from "@/repositories/subscription-repository";
import { formatRupiah } from "@/config/site";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Langganan Saya — Jepang dari Nol" };

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu konfirmasi",
  paid: "Lunas",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  refunded: "Dikembalikan",
};

export default async function MySubscriptionPage() {
  const { user } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const [plans, subscriptions, payments] = await Promise.all([
    listActivePlans(supabase),
    getActiveSubscriptions(supabase, user.id),
    listUserPayments(supabase, user.id),
  ]);
  const planName = (planId: string) =>
    plans.find((p) => p.id === planId)?.name ?? "Paket";

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Langganan Saya</h1>

      <section className="mt-6">
        <h2 className="text-lg font-extrabold text-navy-900">Paket aktif</h2>
        {subscriptions.length === 0 ? (
          <p className="mt-2 rounded-2xl border border-navy-100 bg-navy-50 px-5 py-4 text-navy-700">
            Belum ada paket premium aktif. Kamu tetap bisa belajar semua materi
            gratis (Fase 0, Fase Karir K01–K03, dan cuplikan modul).
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {subscriptions.map((s) => (
              <li key={s.id} className="rounded-2xl border border-success bg-green-50 px-5 py-4">
                <span className="font-bold text-navy-900">{planName(s.plan_id)}</span>
                <span className="ml-2 text-sm text-navy-700">
                  aktif sejak {new Date(s.starts_at).toLocaleDateString("id-ID")}
                  {s.expires_at
                    ? ` · sampai ${new Date(s.expires_at).toLocaleDateString("id-ID")}`
                    : " · tanpa kedaluwarsa (sekali bayar)"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-navy-900">Pilih paket</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {plans.map((plan) => (
            <article key={plan.id} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-navy-900">{plan.name}</h3>
              <p className="mt-1 text-2xl font-extrabold text-navy-900">
                {formatRupiah(plan.price_idr)}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy-700">
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="mt-3 text-sm text-navy-600">
          Pembelian dilakukan dari halaman{" "}
          <Link href="/pricing" className="font-bold text-accent-600 hover:underline">
            Harga
          </Link>
          . Paket aktif hanya setelah pembayaran terverifikasi.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-navy-900">Riwayat transaksi</h2>
        {payments.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada transaksi.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
                <span className="font-semibold text-navy-900">
                  {planName(p.plan_id)} — {formatRupiah(p.amount_idr)}
                </span>
                <span className="text-sm text-navy-600">
                  {new Date(p.created_at).toLocaleDateString("id-ID")} ·{" "}
                  {STATUS_LABEL[p.status] ?? p.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
