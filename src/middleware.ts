import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { roleHome, type UserRole } from "@/types";
import {
  SESSION_ONLY_COOKIE,
  shouldStripLifetime,
  stripCookieLifetime,
} from "@/lib/auth/session-cookies";

type CookieToSet = { name: string; value: string; options: CookieOptions };

const PROTECTED = /^\/(student|instructor|admin)(\/|$)/;
const AUTH_PAGES = /^\/(login|register|forgot-password)(\/|$)/;

/**
 * Penyegar sesi Supabase + perlindungan rute per peran.
 * Peran dibaca dari tabel profiles memakai sesi pengguna sendiri (RLS),
 * jadi keputusan akses selalu divalidasi server-side, bukan dari UI.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED.test(pathname);
  const isAuthPage = AUTH_PAGES.test(pathname);

  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    // Backend belum dikonfigurasi: rute terproteksi tidak dapat diverifikasi.
    if (isProtected) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        // "Ingat saya" nonaktif → cookie auth menjadi cookie sesi
        // (masa berlakunya dicabut; menutup browser mengakhiri sesi).
        const sessionOnly =
          request.cookies.get(SESSION_ONLY_COOKIE)?.value === "1";
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(
            name,
            value,
            shouldStripLifetime(name, value, sessionOnly)
              ? stripCookieLifetime(options)
              : options
          )
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (isProtected) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return response;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role_id")
    .eq("id", user.id)
    .maybeSingle();
  const role = ((profile?.role_id as UserRole | undefined) ?? "STUDENT") as UserRole;

  if (isAuthPage) {
    return NextResponse.redirect(new URL(roleHome(role), request.url));
  }
  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL(roleHome(role), request.url));
  }
  if (pathname.startsWith("/instructor") && role === "STUDENT") {
    return NextResponse.redirect(new URL("/student", request.url));
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
