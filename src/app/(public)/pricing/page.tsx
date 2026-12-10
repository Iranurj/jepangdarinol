import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { listActivePlans } from "@/repositories/subscription-repository";
import { getCurrentUser } from "@/services/auth-service";
import { BuyButton } from "@/modules/payments/components/buy-button";
import { formatRupiah, pricing as staticPricing } from "@/config/site";

export const metadata: Metadata = { title: "Harga — Jepang dari Nol" };

export default async function PricingPage() {
  const configured = isSupabaseConfigured();
  const current = configured ? await getCurrentUser() : null;

  const dbPlans = configured
    ? await listActivePlans(await createClient())
    : [];
  const useDb = dbPlans.length > 0;

  const plans = useDb
    ? dbPlans.map((p) => ({
        id: p.id,
        nama: p.name,
        harga: p.price_idr,
        fitur: p.features,
        code: p.code,
      }))
    : staticPricing.map((p) => ({
        id: p.id,
        nama: p.nama,
        harga: p.harga,
        fitur: [...p.fitur],
        code: p.id.toUpperCase(),
      }));

  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-3xl font-extrabold text-navy-900">Harga — sekali bayar</h1>
      <p className="mt-2 max-w-2xl text-navy-700">
        Bukan langganan bulanan. Bayar sekali, akses paketmu seterusnya. Paket
        aktif hanya setelah pembayaran terverifikasi — tidak ada aktivasi
        otomatis dari halaman sukses.
      </p>
      {!configured && (
        <p role="status" className="mt-4 rounded-xl bg-warm-300 px-4 py-3 text-sm font-semibold text-navy-900">
          Pembelian online belum aktif di lingkungan ini; daftar harga di bawah
          adalah harga resmi program.
        </p>
      )}
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className="flex flex-col rounded-2xl border border-navy-100 bg-white p-6 shadow-sm"
          >
            <h2 className="font-bold text-navy-900">{plan.nama}</h2>
            <p className="mt-2 text-3xl font-extrabold text-navy-900">
              {formatRupiah(plan.harga)}
            </p>
            <ul className="mb-6 mt-4 list-disc space-y-1 pl-5 text-sm text-navy-700">
              {plan.fitur.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="mt-auto">
              {plan.harga > 0 && useDb ? (
                <BuyButton planId={plan.id} loggedIn={Boolean(current)} />
              ) : plan.harga > 0 ? (
                <p className="text-sm font-semibold text-navy-600">
                  Pembelian dibuka saat pembayaran online aktif.
                </p>
              ) : (
                <p className="text-sm font-semibold text-success">
                  Langsung terbuka — tanpa pembayaran.
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
