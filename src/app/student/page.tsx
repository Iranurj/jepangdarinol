import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { getStreak, listEnrolledCourseIds } from "@/repositories/progress-repository";
import {
  getProgressByLevel,
  listAchievementsForUser,
} from "@/repositories/dashboard-repository";
import { getActiveSubscriptions } from "@/repositories/subscription-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Dashboard Siswa — Jepang dari Nol" };

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-navy-600">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-navy-900">{value}</p>
      {sub && <p className="mt-1 text-sm text-navy-600">{sub}</p>}
    </div>
  );
}

export default async function StudentDashboardPage() {
  const { user, profile } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-extrabold text-navy-900">
          Halo, {profile.display_name ?? "Pembelajar"} 👋
        </h1>
        <div className="mt-6">
          <BackendNotice />
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const [streak, progressByLevel, achievements, enrolledIds, subscriptions] =
    await Promise.all([
      getStreak(supabase, user.id),
      getProgressByLevel(supabase, user.id),
      listAchievementsForUser(supabase, user.id),
      listEnrolledCourseIds(supabase, user.id),
      getActiveSubscriptions(supabase, user.id),
    ]);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">
        Halo, {profile.display_name ?? "Pembelajar"} 👋
      </h1>
      <p className="mt-1 text-navy-700">
        Teruskan belajarmu hari ini — konsistensi mengalahkan durasi.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total XP" value={`${streak?.total_xp ?? 0}`} sub={`Level ${streak?.level ?? 1}`} />
        <StatCard label="Streak belajar" value={`${streak?.current_streak ?? 0} hari`} sub={`Terpanjang ${streak?.longest_streak ?? 0} hari`} />
        <StatCard label="Kursus diikuti" value={`${enrolledIds.length}`} />
        <StatCard label="Paket aktif" value={`${subscriptions.length}`} sub="Lihat di Langganan Saya" />
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Progres per fase</h2>
        {progressByLevel.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada level yang diterbitkan.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {progressByLevel.map((lp) => {
              const pct =
                lp.totalLessons > 0
                  ? Math.round((lp.completedLessons / lp.totalLessons) * 100)
                  : 0;
              return (
                <div key={lp.levelId} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-bold text-navy-900">{lp.title}</p>
                    <p className="text-sm text-navy-600">
                      {lp.completedLessons}/{lp.totalLessons} pelajaran · {pct}%
                    </p>
                  </div>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-navy-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progres ${lp.title}`}>
                    <div className="h-full bg-success" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold text-navy-900">Pencapaian</h2>
        {achievements.length === 0 ? (
          <p className="mt-2 text-navy-600">Belum ada pencapaian yang tersedia.</p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((a) => (
              <div
                key={a.id}
                className={`rounded-2xl border p-5 ${
                  a.earned
                    ? "border-success bg-green-50"
                    : "border-navy-100 bg-white opacity-70"
                }`}
              >
                <p className="font-bold text-navy-900">
                  {a.earned ? "🏅 " : "🔒 "}
                  {a.name}
                </p>
                {a.description && <p className="mt-1 text-sm text-navy-700">{a.description}</p>}
                <p className="mt-1 text-sm font-semibold text-navy-600">+{a.xp_reward} XP</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="mt-10">
        <Link href="/courses" className="font-bold text-accent-600 hover:underline">
          Buka katalog kursus →
        </Link>
      </p>
    </main>
  );
}
