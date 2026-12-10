import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Catat aksi penting ke audit_logs (hanya-tambah).
 * Kegagalan pencatatan tidak menggagalkan aksi utama — cukup diabaikan
 * agar panel admin tetap berfungsi; log adalah lapisan pengawasan.
 */
export async function logAudit(
  supabase: SupabaseClient,
  input: {
    actorId: string;
    action: string;
    entity: string;
    entityId?: string | null;
    before?: unknown;
    after?: unknown;
  }
): Promise<void> {
  try {
    await supabase.from("audit_logs").insert({
      actor_id: input.actorId,
      action: input.action,
      entity: input.entity,
      entity_id: input.entityId ?? null,
      before: (input.before as Record<string, unknown>) ?? null,
      after: (input.after as Record<string, unknown>) ?? null,
    });
  } catch {
    // sengaja diabaikan — lihat catatan di atas
  }
}
