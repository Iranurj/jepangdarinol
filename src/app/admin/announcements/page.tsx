import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { AnnouncementForm } from "@/modules/admin/components/admin-controls";
import { PublishToggle } from "@/modules/instructor/components/publish-toggle";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Pengumuman — Admin" };

interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  is_published: boolean;
  created_at: string;
}

export default async function AdminAnnouncementsPage() {
  await requireRole("ADMIN");

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, body, is_published, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Gagal membaca pengumuman: ${error.message}`);
  const announcements = (data as AnnouncementRow[]) ?? [];

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-extrabold text-navy-900">Pengumuman</h1>
      <div className="mt-6">
        <AnnouncementForm />
      </div>
      <ul className="mt-8 space-y-2">
        {announcements.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm">
            <span>
              <span className="font-semibold text-navy-900">{a.title}</span>
              <span className="block text-sm text-navy-600">
                {new Date(a.created_at).toLocaleDateString("id-ID")}
              </span>
            </span>
            <PublishToggle table="announcements" id={a.id} published={a.is_published} />
          </li>
        ))}
      </ul>
    </main>
  );
}
