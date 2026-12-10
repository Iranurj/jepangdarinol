import type { Metadata } from "next";
import { requireRole } from "@/services/auth-service";
import { LogoutButton } from "@/modules/auth/components/logout-button";

export const metadata: Metadata = { title: "Dashboard Pengajar — Jepang dari Nol" };

export default async function InstructorHomePage() {
  const { profile } = await requireRole("INSTRUCTOR", "ADMIN");
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-900">
            Halo, {profile.display_name ?? "Pengajar"} 👋
          </h1>
          <p className="mt-1 text-navy-700">
            Kamu masuk sebagai pengajar. Panel kelola materi dibangun di Phase 5.
          </p>
        </div>
        <LogoutButton />
      </div>
    </main>
  );
}
