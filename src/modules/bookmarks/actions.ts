"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import {
  addBookmark,
  isBookmarked,
  removeBookmark,
} from "@/repositories/bookmark-repository";
import type { ActionResult } from "@/modules/courses/actions";

export async function toggleBookmarkAction(
  lessonId: string
): Promise<ActionResult & { bookmarked?: boolean }> {
  if (!isSupabaseConfigured()) {
    return { error: "Backend belum dikonfigurasi di lingkungan ini." };
  }
  const current = await getCurrentUser();
  if (!current) return { error: "Kamu harus masuk dulu." };

  const supabase = await createClient();
  try {
    const exists = await isBookmarked(supabase, current.user.id, lessonId);
    if (exists) {
      await removeBookmark(supabase, current.user.id, lessonId);
    } else {
      await addBookmark(supabase, current.user.id, lessonId);
    }
    revalidatePath("/student/bookmarks");
    revalidatePath(`/student/lessons/${lessonId}`);
    return {
      bookmarked: !exists,
      message: exists ? "Dihapus dari simpanan." : "Pelajaran disimpan.",
    };
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Gagal mengubah simpanan.",
    };
  }
}
