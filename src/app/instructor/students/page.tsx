import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { listStudentProgress } from "@/repositories/dashboard-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Progres Siswa — Pengajar" };

export default async function InstructorStudentsPage() {
  await requireRole("INSTRUCTOR", "ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const students = await listStudentProgress(supabase);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Progres Siswa</h1>
      {students.length === 0 ? (
        <p className="mt-4 text-navy-600">Belum ada siswa terdaftar.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-navy-100">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-navy-50 text-navy-900">
              <tr>
                <th className="px-4 py-3">Siswa</th>
                <th className="px-4 py-3">Pelajaran selesai</th>
                <th className="px-4 py-3">Total XP</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Streak</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.userId} className="border-t border-navy-100">
                  <td className="px-4 py-3 font-semibold text-navy-900">
                    {s.displayName ?? "(tanpa nama)"}
                  </td>
                  <td className="px-4 py-3">{s.completedLessons}</td>
                  <td className="px-4 py-3">{s.totalXp}</td>
                  <td className="px-4 py-3">{s.level}</td>
                  <td className="px-4 py-3">{s.currentStreak} hari</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
