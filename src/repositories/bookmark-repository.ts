import type { SupabaseClient } from "@supabase/supabase-js";

export interface BookmarkRow {
  id: string;
  lesson_id: string;
  created_at: string;
  lessonTitle: string;
  moduleId: string;
  moduleTitle: string;
  moduleCode: string;
}

export async function isBookmarked(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_bookmarks")
    .select("id")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId)
    .maybeSingle();
  if (error) throw new Error(`Gagal memeriksa bookmark: ${error.message}`);
  return Boolean(data);
}

export async function addBookmark(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<void> {
  const { error } = await supabase
    .from("user_bookmarks")
    .upsert(
      { user_id: userId, lesson_id: lessonId },
      { onConflict: "user_id,lesson_id" }
    );
  if (error) throw new Error(`Gagal menyimpan pelajaran: ${error.message}`);
}

export async function removeBookmark(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<void> {
  const { error } = await supabase
    .from("user_bookmarks")
    .delete()
    .eq("user_id", userId)
    .eq("lesson_id", lessonId);
  if (error) throw new Error(`Gagal menghapus simpanan: ${error.message}`);
}

export async function listBookmarksForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<BookmarkRow[]> {
  const { data, error } = await supabase
    .from("user_bookmarks")
    .select(
      "id, lesson_id, created_at, lessons(title, module_id, modules(code, title))"
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Gagal membaca simpanan: ${error.message}`);

  type Row = {
    id: string;
    lesson_id: string;
    created_at: string;
    lessons?: {
      title?: string;
      module_id?: string;
      modules?: { code?: string; title?: string };
    };
  };
  return ((data as Row[]) ?? []).map((r) => ({
    id: r.id,
    lesson_id: r.lesson_id,
    created_at: r.created_at,
    lessonTitle: r.lessons?.title ?? "Pelajaran",
    moduleId: r.lessons?.module_id ?? "",
    moduleTitle: r.lessons?.modules?.title ?? "",
    moduleCode: r.lessons?.modules?.code ?? "",
  }));
}
