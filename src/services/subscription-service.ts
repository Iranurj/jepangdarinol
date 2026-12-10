import type { SupabaseClient } from "@supabase/supabase-js";
import { getActivePlanCodes } from "@/repositories/subscription-repository";
import type { CourseLevel } from "@/types";

/**
 * Gerbang premium server-side.
 * Paket sekali bayar: N5 membuka level N5, N4 membuka level N4,
 * BUNDEL membuka keduanya. Level non-premium selalu terbuka.
 */
export function requiredPlanCodes(levelCode: string): string[] {
  switch (levelCode) {
    case "N5":
      return ["N5", "BUNDEL"];
    case "N4":
      return ["N4", "BUNDEL"];
    default:
      return [];
  }
}

/** Fungsi murni: apakah kumpulan paket aktif membuka level ini? */
export function planCodesCoverLevel(
  activePlanCodes: string[],
  level: Pick<CourseLevel, "code" | "is_premium">
): boolean {
  if (!level.is_premium) return true;
  const required = requiredPlanCodes(level.code);
  if (required.length === 0) return true;
  return activePlanCodes.some((code) => required.includes(code));
}

export async function canAccessLevel(
  supabase: SupabaseClient,
  userId: string,
  level: Pick<CourseLevel, "code" | "is_premium">
): Promise<boolean> {
  if (!level.is_premium) return true;
  const codes = await getActivePlanCodes(supabase, userId);
  return planCodesCoverLevel(codes, level);
}
