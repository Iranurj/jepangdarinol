import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { countRows, sumPaidPayments } from "@/repositories/dashboard-repository";
import { countActiveSubscriptions } from "@/repositories/subscription-repository";
import { formatRupiah } from "@/config/site";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Admin Overview — Jepang dari Nol" };

export default async function AdminOverviewPage() {
  await requireRole("ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const [users, pendingPayments, activeSubs, paidTotal, publishedModules] =
    await Promise.all([
      countRows(supabase, "profiles"),
      countRows(supabase, "payments", { column: "status", value: "pending" }),
      countActiveSubscriptions(supabase),
      sumPaidPayments(supabase),
      countRows(supabase, "modules", { column: "is_published", value: true }),
    ]);

  const cards = [
    { label: "Total pengguna", value: `${users}`, href: "/admin/users" },
    { label: "Pembayaran menunggu konfirmasi", value: `${pendingPayments}`, href: "/admin/payments" },
    { label: "Langganan aktif", value: `${activeSubs}`, href: "/admin/payments" },
    {
      label: "Pendapatan tercatat (status paid)",
      value: formatRupiah(paidTotal),
      href: "/admin/payments",
    },
    { label: "Modul terbit", value: `${publishedModules}`, href: "/admin/content" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Overview</h1>
      <p className="mt-1 text-navy-700">
        Angka di bawah dibaca langsung dari database. Pendapatan hanya menghitung
        pembayaran yang sudah terverifikasi berstatus paid.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm hover:border-accent-500"
          >
            <p className="text-sm font-semibold text-navy-600">{c.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-navy-900">{c.value}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
