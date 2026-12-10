/**
 * Logika murni sertifikat: kelayakan penerbitan + format nomor.
 * Sertifikat terbit saat SEMUA pelajaran terbit dalam satu level tuntas.
 */

export function isLevelComplete(
  totalPublishedLessons: number,
  completedLessons: number
): boolean {
  return totalPublishedLessons > 0 && completedLessons >= totalPublishedLessons;
}

/** Nomor sertifikat unik, mis. JDN-N5-20261210-8F3K2Q. */
export function buildCertificateNo(
  levelCode: string,
  date: Date,
  suffix: string
): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `JDN-${levelCode.toUpperCase()}-${y}${m}${d}-${suffix.toUpperCase()}`;
}

/** Kode verifikasi pendek dari suffix acak yang sama. */
export function buildVerifyCode(suffix: string): string {
  return suffix.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

/** Suffix acak 6 char (huruf+angka, tanpa karakter ambigu 0/O/1/I). */
export function randomSuffix(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
