import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getProfileById } from "@/repositories/profile-repository";
import { roleHome } from "@/types";

export const runtime = "edge";

/**
 * Callback tautan email Supabase (konfirmasi pendaftaran & atur ulang sandi).
 * Menukar `code` menjadi sesi, lalu mengarahkan ke tujuan yang aman.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  // Tujuan eksplisit dari email (mis. /reset-password) didahulukan.
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return NextResponse.redirect(`${origin}${next}`);
  }

  const profile = await getProfileById(supabase, data.user.id);
  return NextResponse.redirect(`${origin}${roleHome(profile?.role_id ?? "STUDENT")}`);
}
