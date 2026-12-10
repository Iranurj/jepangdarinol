import type { CookieOptions } from "@supabase/ssr";

/**
 * "Ingat saya" — penanda sesi-saja.
 *
 * Bila pengguna masuk TANPA mencentang Ingat Saya, server action login
 * menanam cookie penanda ini (cookie sesi, tanpa Max-Age). Middleware lalu
 * mencabut masa berlaku (maxAge/expires) cookie auth Supabase (`sb-*`)
 * pada setiap respons, sehingga cookie auth ikut menjadi cookie sesi:
 * menutup browser mengakhiri sesi. Bila Ingat Saya dicentang, penanda
 * dihapus dan cookie auth mempertahankan masa berlaku bawaannya
 * (persisten antar sesi browser).
 *
 * Batas jujur: fitur pemulihan sesi milik browser (mis. Chrome
 * "Lanjutkan dari terakhir kali") dapat memulihkan cookie sesi; itu
 * perilaku browser di luar kendali aplikasi.
 */
export const SESSION_ONLY_COOKIE = "jdn-session-only";

/** True bila masa berlaku cookie ini harus dicabut pada respons. */
export function shouldStripLifetime(
  cookieName: string,
  value: string,
  sessionOnly: boolean
): boolean {
  // Hanya cookie auth Supabase berisi token; cookie penghapusan (nilai
  // kosong / maxAge 0 dari signOut) TIDAK boleh dicabut masa berlakunya.
  return sessionOnly && cookieName.startsWith("sb-") && value.length > 0;
}

/** Salinan opsi cookie tanpa maxAge & expires (menjadi cookie sesi). */
export function stripCookieLifetime(options: CookieOptions): CookieOptions {
  const next: CookieOptions = { ...options };
  delete next.maxAge;
  delete next.expires;
  return next;
}
