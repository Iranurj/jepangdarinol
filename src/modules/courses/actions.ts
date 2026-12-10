"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import { enrollUserInCourse } from "@/repositories/progress-repository";

export interface ActionResult {
  error?: string;
  message?: string;
}

export async function enrollAction(courseId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { error: "Backend belum dikonfigurasi di lingkungan ini." };
  }
  const current = await getCurrentUser();
  if (!current) return { error: "Kamu harus masuk dulu untuk mendaftar kursus." };

  const supabase = await createClient();
  try {
    await enrollUserInCourse(supabase, current.user.id, courseId);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal mendaftar kursus." };
  }
  revalidatePath("/courses");
  return { message: "Kamu sudah terdaftar di kursus ini. Selamat belajar!" };
}
