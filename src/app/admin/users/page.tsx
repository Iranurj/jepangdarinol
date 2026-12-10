import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { listProfiles } from "@/repositories/profile-repository";
import { RoleSelect } from "@/modules/admin/components/admin-controls";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Kelola Pengguna — Admin" };

export default async function AdminUsersPage() {
  await requireRole("ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const profiles = await listProfiles(supabase);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Pengguna ({profiles.length})</h1>
      <p className="mt-1 text-navy-700">
        Perubahan peran dicatat di audit log dan berlaku segera. Beri peran
        INSTRUCTOR/ADMIN hanya kepada orang yang dipercaya.
      </p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-navy-100">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-navy-50 text-navy-900">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Terdaftar</th>
              <th className="px-4 py-3">Peran</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p) => (
              <tr key={p.id} className="border-t border-navy-100">
                <td className="px-4 py-3 font-semibold text-navy-900">
                  {p.display_name ?? "(tanpa nama)"}
                </td>
                <td className="px-4 py-3">
                  {new Date(p.created_at).toLocaleDateString("id-ID")}
                </td>
                <td className="px-4 py-3">
                  <RoleSelect userId={p.id} currentRole={p.role_id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
