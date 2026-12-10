import type { SupabaseClient } from "@supabase/supabase-js";

export interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  published_at: string | null;
  created_at: string;
}

export async function listPublishedAnnouncements(
  supabase: SupabaseClient,
  limit = 10
): Promise<AnnouncementRow[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, body, published_at, created_at")
    .eq("is_published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw new Error(`Gagal membaca pengumuman: ${error.message}`);
  return (data as AnnouncementRow[]) ?? [];
}

export async function listReadAnnouncementIds(
  supabase: SupabaseClient,
  userId: string
): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("announcement_reads")
    .select("announcement_id")
    .eq("user_id", userId);
  if (error) throw new Error(`Gagal membaca status baca: ${error.message}`);
  return new Set(
    ((data as { announcement_id: string }[]) ?? []).map((r) => r.announcement_id)
  );
}

export async function markAnnouncementsRead(
  supabase: SupabaseClient,
  userId: string,
  announcementIds: string[]
): Promise<void> {
  if (announcementIds.length === 0) return;
  const rows = announcementIds.map((id) => ({
    user_id: userId,
    announcement_id: id,
  }));
  const { error } = await supabase
    .from("announcement_reads")
    .upsert(rows, { onConflict: "user_id,announcement_id", ignoreDuplicates: true });
  if (error) throw new Error(`Gagal menandai terbaca: ${error.message}`);
}
