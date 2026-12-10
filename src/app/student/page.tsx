import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Play,
  PlayCircle,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { getStreak, listEnrolledCourseIds } from "@/repositories/progress-repository";
import {
  getProgressByLevel,
  getUpcomingLessons,
  listAchievementsForUser,
} from "@/repositories/dashboard-repository";
import { getActiveSubscriptions } from "@/repositories/subscription-repository";
import { listCertificatesForUser } from "@/repositories/certificate-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Dashboard Siswa — Jepang dari Nol" };

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-navy-900">
      <span aria-hidden className="h-6 w-1.5 rounded-full bg-brand-500" />
      {children}
    </h2>
  );
}

export default async function StudentDashboardPage() {
  const { user, profile } = await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");
  const nama = profile.display_name ?? "Pembelajar";

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-extrabold text-navy-900">Halo, {nama} 👋</h1>
        <div className="mt-6">
          <BackendNotice />
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const [streak, progressByLevel, achievements, enrolledIds, subscriptions, upcoming, certificates] =
    await Promise.all([
      getStreak(supabase, user.id),
      getProgressByLevel(supabase, user.id),
      listAchievementsForUser(supabase, user.id),
      listEnrolledCourseIds(supabase, user.id),
      getActiveSubscriptions(supabase, user.id),
      getUpcomingLessons(supabase, user.id),
      listCertificatesForUser(supabase, user.id),
    ]);

  const totalLessons = progressByLevel.reduce((s, l) => s + l.totalLessons, 0);
  const doneLessons = progressByLevel.reduce((s, l) => s + l.completedLessons, 0);
  const overallPct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0;
  const current = upcoming.current;
  const next = upcoming.next;
  const currentPct =
    current && current.totalInLevel > 0
      ? Math.round(((current.positionInLevel - 1) / current.totalInLevel) * 100)
      : 0;
  const isPremium = subscriptions.length > 0;

  // Cincin progres (SVG)
  const R = 52;
  const CIRC = 2 * Math.PI * R;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-5 lg:py-8">
      {/* Banner sambutan */}
      <section className="relative overflow-hidden rounded-3xl shadow-sm">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/images/hero-fuji.jpg)" }}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/60 to-transparent" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/karakter-sakura.png"
          alt=""
          aria-hidden
          className="absolute -right-2 bottom-0 hidden h-full w-auto object-cover [mask-image:linear-gradient(to_left,black_75%,transparent)] sm:block"
        />
        <div className="relative max-w-xl p-6 sm:p-8">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-brand-600 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {isPremium ? "Paket premium aktif" : "Selamat belajar!"}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-navy-900">
            Selamat Datang, {nama}!
          </h1>
          <p className="mt-1.5 text-navy-700">
            Terus semangat belajar bahasa Jepang — langkah demi langkah bersama
            Jepang dari Nol. <span className="font-jp font-bold">がんばって！</span>
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-sm font-semibold text-navy-800 shadow-sm">
            <Target className="h-4 w-4 text-brand-500" aria-hidden />
            Target hari ini: selesaikan 1 pelajaran
          </p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          {/* Pelajaran Saat Ini */}
          <section>
            <SectionTitle>Pelajaran Saat Ini</SectionTitle>
            {current ? (
              <article className="mt-4 overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-sm sm:flex">
                <div
                  aria-hidden
                  className="relative h-44 shrink-0 bg-cover bg-center sm:h-auto sm:w-64"
                  style={{ backgroundImage: "url(/images/torii.jpg)" }}
                >
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow">
                      <Play className="ml-0.5 h-6 w-6 text-navy-900" aria-hidden />
                    </span>
                  </span>
                </div>
                <div className="min-w-0 flex-1 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                      {current.levelCode}
                    </span>
                    <span className="text-sm text-navy-600">
                      Pelajaran {current.positionInLevel} dari {current.totalInLevel} di level ini
                    </span>
                    <span className="ml-auto text-sm font-bold text-navy-900">{currentPct}%</span>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-navy-100"
                    role="progressbar"
                    aria-valuenow={currentPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Progres level ini"
                  >
                    <div className="h-full bg-brand-500" style={{ width: `${currentPct}%` }} />
                  </div>
                  <h3 className="mt-3 text-xl font-extrabold text-navy-900">{current.lessonTitle}</h3>
                  <p className="mt-1 text-sm text-navy-600">
                    Modul {current.moduleCode} — {current.moduleTitle} · {current.levelTitle}
                  </p>
                  <Link
                    href={`/student/lessons/${current.lessonId}`}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600"
                  >
                    <PlayCircle className="h-5 w-5" aria-hidden />
                    {doneLessons > 0 ? "Lanjutkan Belajar" : "Mulai Belajar"}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </article>
            ) : (
              <p className="mt-4 rounded-3xl border border-navy-100 bg-white px-6 py-8 text-navy-700 shadow-sm">
                {totalLessons > 0
                  ? "Luar biasa — semua pelajaran terbit sudah kamu selesaikan. Sertifikatmu ada di menu Sertifikat."
                  : "Belum ada pelajaran terbit. Jelajahi katalog kursus untuk mulai."}{" "}
                <Link href="/courses" className="font-bold text-accent-600 hover:underline">
                  Buka katalog →
                </Link>
              </p>
            )}
          </section>

          {/* Fitur Pembelajaran */}
          <section>
            <SectionTitle>Fitur Pembelajaran</SectionTitle>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                {
                  href: "/courses",
                  icon: PlayCircle,
                  judul: "Video Pembelajaran",
                  isi: "Belajar dengan penjelasan interaktif",
                  warna: "bg-accent-50 text-accent-600",
                },
                {
                  href: "/student/flashcards",
                  icon: BookOpen,
                  judul: "Kosakata & Kanji",
                  isi: "Perluas kosakata dan kenali kanji",
                  warna: "bg-green-50 text-success",
                },
                {
                  href: "/courses",
                  icon: ClipboardCheck,
                  judul: "Latihan Soal",
                  isi: "Uji pemahamanmu dengan kuis per modul",
                  warna: "bg-warm-300/20 text-warm-500",
                },
                {
                  href: "#progres",
                  icon: BarChart3,
                  judul: "Pantau Progres",
                  isi: "Lihat perkembangan belajarmu",
                  warna: "bg-brand-50 text-brand-500",
                },
              ].map((f) => (
                <Link
                  key={f.judul}
                  href={f.href}
                  className="rounded-3xl border border-navy-100 bg-white p-5 text-center shadow-sm transition hover:border-brand-200"
                >
                  <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${f.warna}`}>
                    <f.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <span className="mt-3 block font-bold text-navy-900">{f.judul}</span>
                  <span className="mt-1 block text-sm text-navy-600">{f.isi}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Pencapaian */}
          <section>
            <SectionTitle>Pencapaian</SectionTitle>
            {achievements.length === 0 ? (
              <p className="mt-3 text-navy-600">Belum ada pencapaian yang tersedia.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {achievements.map((a) => (
                  <div
                    key={a.id}
                    className={`rounded-3xl border p-5 ${
                      a.earned ? "border-success/40 bg-green-50" : "border-navy-100 bg-white opacity-70"
                    }`}
                  >
                    <p className="flex items-center gap-2 font-bold text-navy-900">
                      {a.earned ? (
                        <Trophy className="h-5 w-5 text-success" aria-hidden />
                      ) : (
                        <Award className="h-5 w-5 text-navy-400" aria-hidden />
                      )}
                      {a.name}
                    </p>
                    {a.description && <p className="mt-1 text-sm text-navy-700">{a.description}</p>}
                    <p className="mt-1 text-sm font-semibold text-navy-600">+{a.xp_reward} XP</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-6">
          <section id="progres" className="rounded-3xl border border-navy-100 bg-white p-6 shadow-sm">
            <h2 className="font-extrabold text-navy-900">Progres Belajarmu</h2>
            <div className="mt-4 flex items-center gap-5">
              <div className="relative h-32 w-32 shrink-0">
                <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                  <circle cx="64" cy="64" r={R} fill="none" strokeWidth="12" className="stroke-navy-100" />
                  <circle
                    cx="64"
                    cy="64"
                    r={R}
                    fill="none"
                    strokeWidth="12"
                    strokeLinecap="round"
                    className="stroke-brand-500"
                    strokeDasharray={CIRC}
                    strokeDashoffset={CIRC - (CIRC * overallPct) / 100}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold text-navy-900">
                  {overallPct}%
                </span>
              </div>
              <ul className="min-w-0 flex-1 space-y-2 text-sm">
                <li className="flex items-center gap-2 text-navy-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-500" aria-hidden />
                  {doneLessons} / {totalLessons} pelajaran selesai
                </li>
                <li className="flex items-center gap-2 text-navy-700">
                  <BookOpen className="h-4 w-4 shrink-0 text-accent-500" aria-hidden />
                  {enrolledIds.length} kursus diikuti
                </li>
                <li className="flex items-center gap-2 text-navy-700">
                  <Award className="h-4 w-4 shrink-0 text-warm-500" aria-hidden />
                  {certificates.length} sertifikat diraih
                </li>
              </ul>
            </div>
            <div className="mt-5 space-y-3">
              {progressByLevel.map((lp) => {
                const pct =
                  lp.totalLessons > 0 ? Math.round((lp.completedLessons / lp.totalLessons) * 100) : 0;
                return (
                  <div key={lp.levelId}>
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="font-semibold text-navy-800">{lp.title}</span>
                      <span className="text-navy-600">
                        {lp.completedLessons}/{lp.totalLessons} · {pct}%
                      </span>
                    </div>
                    <div
                      className="mt-1 h-2 overflow-hidden rounded-full bg-navy-100"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progres ${lp.title}`}
                    >
                      <div className="h-full bg-success" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-navy-800">
              <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-warm-500" aria-hidden />
              Terus belajar, kamu pasti bisa!
            </p>
          </section>

          <section className="rounded-3xl bg-navy-900 p-6 text-white shadow-sm">
            <h2 className="flex items-center gap-2 font-extrabold">
              <Flame className="h-5 w-5 text-warm-300" aria-hidden />
              Streak Belajar
            </h2>
            <p className="mt-3 text-4xl font-extrabold">
              {streak?.current_streak ?? 0} <span className="text-lg font-bold">Hari</span>
            </p>
            <p className="mt-1 text-sm text-white/70">
              Terpanjang {streak?.longest_streak ?? 0} hari · Total {streak?.total_xp ?? 0} XP · Level{" "}
              {streak?.level ?? 1}
            </p>
            <p className="mt-2 text-sm text-white/70">Terus pertahankan semangatmu!</p>
          </section>

          {next && (
            <section className="rounded-3xl border border-navy-100 bg-white p-6 shadow-sm">
              <SectionTitle>Langkah Berikutnya</SectionTitle>
              <p className="mt-3 font-bold text-navy-900">{next.lessonTitle}</p>
              <p className="mt-0.5 text-sm text-navy-600">
                Modul {next.moduleCode} — {next.moduleTitle}
              </p>
              <Link
                href={`/student/modules/${next.moduleId}`}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border-2 border-navy-200 px-5 py-2.5 font-bold text-navy-800 hover:bg-navy-50"
              >
                Lihat Semua Materi
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </section>
          )}

          {!isPremium ? (
            <section className="relative overflow-hidden rounded-3xl shadow-sm">
              <div
                aria-hidden
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url(/images/hero-fuji.jpg)" }}
              />
              <div aria-hidden className="absolute inset-0 bg-navy-950/55" />
              <div className="relative p-6">
                <h2 className="text-lg font-extrabold leading-snug text-white">
                  Siap melangkah ke level berikutnya?
                </h2>
                <p className="mt-1 text-sm text-white/80">
                  Buka seluruh modul N5 &amp; N4 dengan paket premium sekali bayar.
                </p>
                <Link
                  href="/pricing"
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 font-bold text-white hover:bg-brand-600"
                >
                  Upgrade ke Premium
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </section>
          ) : (
            <section className="rounded-3xl border border-success/40 bg-green-50 p-6">
              <h2 className="font-extrabold text-navy-900">Paket premium aktif</h2>
              <p className="mt-1 text-sm text-navy-700">
                {subscriptions.length} paket aktif. Kelola di Langganan Saya.
              </p>
              <Link
                href="/student/subscription"
                className="mt-3 inline-block font-bold text-accent-600 hover:underline"
              >
                Lihat langganan →
              </Link>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
