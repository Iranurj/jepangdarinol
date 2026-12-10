import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { countRows } from "@/repositories/dashboard-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Dashboard Pengajar — Jepang dari Nol" };

export default async function InstructorDashboardPage() {
  const { profile } = await requireRole("INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const [courses, modules, lessons, quizzes, students] = await Promise.all([
    countRows(supabase, "courses"),
    countRows(supabase, "modules"),
    countRows(supabase, "lessons"),
    countRows(supabase, "quizzes"),
    countRows(supabase, "profiles", { column: "role_id", value: "STUDENT" }),
  ]);

  const stats = [
    { label: "Kursus", value: courses, href: "/instructor/content" },
    { label: "Modul", value: modules, href: "/instructor/content" },
    { label: "Pelajaran", value: lessons, href: "/instructor/content" },
    { label: "Kuis", value: quizzes, href: "/instructor/quizzes" },
    { label: "Siswa terdaftar", value: students, href: "/instructor/students" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">
        Halo, {profile.display_name ?? "Pengajar"} 👋
      </h1>
      <p className="mt-1 text-navy-700">Kelola materi, kuis, dan pantau progres siswa.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm hover:border-accent-500"
          >
            <p className="text-sm font-semibold text-navy-600">{s.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-navy-900">{s.value}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
