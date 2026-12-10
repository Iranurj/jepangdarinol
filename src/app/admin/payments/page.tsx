import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { listAllPayments } from "@/repositories/subscription-repository";
import { PaymentActions } from "@/modules/admin/components/admin-controls";
import { formatRupiah } from "@/config/site";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Kelola Pembayaran — Admin" };

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu",
  paid: "Lunas",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  refunded: "Refund",
};

export default async function AdminPaymentsPage() {
  await requireRole("ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const payments = await listAllPayments(supabase);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Pembayaran ({payments.length})</h1>
      <p className="mt-1 max-w-3xl text-navy-700">
        Konfirmasi hanya setelah bukti transfer benar-benar terverifikasi.
        Mengonfirmasi akan mengaktifkan langganan paket untuk pengguna dan
        tercatat di audit log.
      </p>
      {payments.length === 0 ? (
        <p className="mt-4 text-navy-600">Belum ada pembayaran.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-navy-100">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-navy-50 text-navy-900">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Paket</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-t border-navy-100">
                  <td className="px-4 py-3">{new Date(p.created_at).toLocaleDateString("id-ID")}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{p.user_name ?? p.user_id.slice(0, 8)}</td>
                  <td className="px-4 py-3">{p.plan_name ?? "—"}</td>
                  <td className="px-4 py-3">{formatRupiah(p.amount_idr)}</td>
                  <td className="px-4 py-3">{STATUS_LABEL[p.status] ?? p.status}</td>
                  <td className="px-4 py-3">
                    {p.status === "pending" ? (
                      <PaymentActions paymentId={p.id} />
                    ) : (
                      <span className="text-navy-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
