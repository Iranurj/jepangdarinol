import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { listCompletedLessonIds } from "@/repositories/progress-repository";
import {
  findCertificateForLevel,
  insertCertificate,
  type CertificateRow,
} from "@/repositories/certificate-repository";
import {
  buildCertificateNo,
  buildVerifyCode,
  isLevelComplete,
  randomSuffix,
} from "@/modules/certificates/eligibility";

/**
 * Periksa ketuntasan satu level; bila semua pelajaran terbit di level itu
 * selesai dan sertifikat belum ada, terbitkan sertifikat (service role —
 * RLS certificates hanya mengizinkan klien membaca miliknya) dan catat ke
 * audit_logs. Kegagalan penerbitan TIDAK menggagalkan penyelesaian
 * pelajaran: fungsi ini menelan error dan mengembalikan null.
 */
export async function maybeIssueCertificate(
  supabase: SupabaseClient,
  userId: string,
  levelId: string
): Promise<CertificateRow | null> {
  try {
    if (!isAdminClientConfigured()) return null;

    const existing = await findCertificateForLevel(supabase, userId, levelId);
    if (existing) return existing;

    const { data: level, error } = await supabase
      .from("course_levels")
      .select(
        "id, code, course_id, modules(lessons(id, is_published), is_published)"
      )
      .eq("id", levelId)
      .maybeSingle();
    if (error || !level) return null;

    type LevelRow = {
      id: string;
      code: string;
      course_id: string;
      modules?: { is_published: boolean; lessons?: { id: string; is_published: boolean }[] }[];
    };
    const row = level as LevelRow;
    const lessonIds = (row.modules ?? [])
      .filter((m) => m.is_published)
      .flatMap((m) => (m.lessons ?? []).filter((l) => l.is_published).map((l) => l.id));

    const completed = new Set(await listCompletedLessonIds(supabase, userId));
    const doneCount = lessonIds.filter((id) => completed.has(id)).length;
    if (!isLevelComplete(lessonIds.length, doneCount)) return null;

    const suffix = randomSuffix();
    const admin = createAdminClient();
    const cert = await insertCertificate(admin, {
      user_id: userId,
      course_id: row.course_id,
      level_id: row.id,
      certificate_no: buildCertificateNo(row.code, new Date(), suffix),
      verify_code: buildVerifyCode(suffix),
    });

    await admin.from("audit_logs").insert({
      actor_id: userId,
      action: "CERTIFICATE_ISSUED",
      entity: "certificates",
      entity_id: cert.id,
      after: { level_code: row.code, certificate_no: cert.certificate_no },
    });

    return cert;
  } catch {
    return null;
  }
}

/** Cari level pemilik sebuah pelajaran, lalu periksa penerbitan sertifikatnya. */
export async function maybeIssueCertificateForLesson(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string
): Promise<CertificateRow | null> {
  try {
    const { data: lesson } = await supabase
      .from("lessons")
      .select("modules(level_id)")
      .eq("id", lessonId)
      .maybeSingle();
    const levelId = (
      lesson as { modules?: { level_id?: string } } | null
    )?.modules?.level_id;
    if (!levelId) return null;
    return maybeIssueCertificate(supabase, userId, levelId);
  } catch {
    return null;
  }
}
