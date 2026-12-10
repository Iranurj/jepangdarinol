import Link from "next/link";
import type { Metadata } from "next";
import { Award } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { listCertificatesForUser } from "@/repositories/certificate-repository";
import { getLevelById } from "@/repositories/course-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Sertifikat Saya — Jepang dari Nol" };

function formatTanggal(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function CertificatesPage() {
  const { user } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const certificates = await listCertificatesForUser(supabase, user.id);
  const withLevels = await Promise.all(
    certificates.map(async (c) => ({
      cert: c,
      level: c.level_id ? await getLevelById(supabase, c.level_id) : null,
    }))
  );

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-navy-900">
        <Award className="h-7 w-7 text-brand-500" aria-hidden />
        Sertifikat Saya
      </h1>
      <p className="mt-1 text-navy-700">
        Sertifikat terbit otomatis saat kamu menuntaskan semua pelajaran dalam
        satu level.
      </p>

      {withLevels.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-navy-100 bg-white px-6 py-8 text-center text-navy-700 shadow-sm">
          Belum ada sertifikat. Selesaikan satu level penuh untuk mendapatkan
          sertifikat pertamamu.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {withLevels.map(({ cert, level }) => (
            <li key={cert.id}>
              <Link
                href={`/student/certificates/${cert.id}`}
                className="flex items-center gap-4 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm hover:border-brand-300"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500">
                  <Award className="h-6 w-6" aria-hidden />
                </span>
                <span>
                  <span className="block font-bold text-navy-900">
                    Sertifikat {level ? `${level.code} — ${level.title}` : "Program"}
                  </span>
                  <span className="block text-sm text-navy-600">
                    {cert.certificate_no} · Terbit {formatTanggal(cert.issued_at)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
