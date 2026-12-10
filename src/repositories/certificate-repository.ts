import type { SupabaseClient } from "@supabase/supabase-js";

export interface CertificateRow {
  id: string;
  user_id: string;
  course_id: string;
  level_id: string | null;
  certificate_no: string;
  verify_code: string;
  issued_at: string;
}

const COLUMNS =
  "id, user_id, course_id, level_id, certificate_no, verify_code, issued_at";

export async function listCertificatesForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<CertificateRow[]> {
  const { data, error } = await supabase
    .from("certificates")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("issued_at", { ascending: false });
  if (error) throw new Error(`Gagal membaca sertifikat: ${error.message}`);
  return (data as CertificateRow[]) ?? [];
}

export async function getCertificateById(
  supabase: SupabaseClient,
  id: string
): Promise<CertificateRow | null> {
  const { data, error } = await supabase
    .from("certificates")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Gagal membaca sertifikat: ${error.message}`);
  return (data as CertificateRow) ?? null;
}

export async function findCertificateForLevel(
  supabase: SupabaseClient,
  userId: string,
  levelId: string
): Promise<CertificateRow | null> {
  const { data, error } = await supabase
    .from("certificates")
    .select(COLUMNS)
    .eq("user_id", userId)
    .eq("level_id", levelId)
    .maybeSingle();
  if (error) throw new Error(`Gagal memeriksa sertifikat: ${error.message}`);
  return (data as CertificateRow) ?? null;
}

/** Insert sertifikat — panggil HANYA dengan klien service role (RLS: klien biasa hanya boleh membaca miliknya). */
export async function insertCertificate(
  admin: SupabaseClient,
  row: {
    user_id: string;
    course_id: string;
    level_id: string;
    certificate_no: string;
    verify_code: string;
  }
): Promise<CertificateRow> {
  const { data, error } = await admin
    .from("certificates")
    .insert(row)
    .select(COLUMNS)
    .single();
  if (error) throw new Error(`Gagal menerbitkan sertifikat: ${error.message}`);
  return data as CertificateRow;
}
