"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import { completeLesson } from "@/services/progress-service";
import { XP_PER_LESSON } from "@/modules/progress/xp";
import type { ActionResult } from "@/modules/courses/actions";

export async function completeLessonAction(
  lessonId: string
): Promise<ActionResult & { xpGained?: number }> {
  if (!isSupabaseConfigured()) {
    return { error: "Backend belum dikonfigurasi di lingkungan ini." };
  }
  const current = await getCurrentUser();
  if (!current) return { error: "Kamu harus masuk dulu." };

  const supabase = await createClient();
  try {
    await completeLesson(supabase, current.user.id, lessonId);
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Gagal menyimpan progres.",
    };
  }
  revalidatePath("/student");
  return {
    message: `Pelajaran ditandai selesai. +${XP_PER_LESSON} XP.`,
    xpGained: XP_PER_LESSON,
  };
}
