import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { getCertificateById } from "@/repositories/certificate-repository";
import { getLevelById } from "@/repositories/course-repository";
import { BackendNotice } from "@/components/layout/backend-notice";
import { PrintButton } from "@/components/dashboard/print-button";

export const metadata: Metadata = { title: "Sertifikat — Jepang dari Nol" };

function formatTanggal(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user, profile } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const cert = await getCertificateById(supabase, id);
  // RLS sudah membatasi ke pemilik; cek eksplisit agar tidak membocorkan keberadaan.
  if (!cert || cert.user_id !== user.id) notFound();
  const level = cert.level_id ? await getLevelById(supabase, cert.level_id) : null;

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <div className="print-hidden flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/student/certificates"
          className="font-semibold text-accent-600 hover:underline"
        >
          ← Semua sertifikat
        </Link>
        <PrintButton />
      </div>

      <div className="certificate-sheet mt-6 overflow-hidden rounded-3xl border-4 border-double border-brand-200 bg-white shadow-sm">
        <div
          aria-hidden
          className="h-28 bg-cover bg-center"
          style={{ backgroundImage: "url(/images/hero-fuji.jpg)" }}
        />
        <div className="px-6 py-10 text-center sm:px-12">
          <span
            aria-hidden
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 font-jp text-4xl font-bold text-white"
          >
            日
          </span>
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.3em] text-navy-500">
            Sertifikat Penyelesaian
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-navy-900">Jepang dari Nol</h1>

          <p className="mt-8 text-navy-600">Diberikan kepada</p>
          <p className="mt-1 text-3xl font-extrabold text-navy-900">
            {profile.display_name ?? "Pembelajar"}
          </p>

          <p className="mx-auto mt-6 max-w-xl text-navy-700">
            yang telah menuntaskan seluruh pelajaran pada level{" "}
            <strong className="text-navy-900">
              {level ? `${level.code} — ${level.title}` : "program"}
            </strong>{" "}
            di platform Jepang dari Nol.
          </p>

          <dl className="mx-auto mt-10 grid max-w-lg gap-4 text-left sm:grid-cols-3">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-navy-500">Nomor sertifikat</dt>
              <dd className="mt-1 font-bold text-navy-900">{cert.certificate_no}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-navy-500">Tanggal terbit</dt>
              <dd className="mt-1 font-bold text-navy-900">{formatTanggal(cert.issued_at)}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-navy-500">Kode verifikasi</dt>
              <dd className="mt-1 font-bold text-navy-900">{cert.verify_code}</dd>
            </div>
          </dl>

          <p className="mt-10 flex items-center justify-center gap-2 text-sm text-navy-500">
            <Printer className="hidden h-4 w-4" aria-hidden />
            Jepang dari Nol · @jepangdarinol
          </p>
        </div>
      </div>
    </main>
  );
}
