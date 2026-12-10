"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Provider = "google" | "github";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden focusable="false">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5.1L1.3 17.2C3.3 21.2 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.9z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.9c.9-2.9 3.6-5 6.8-5z"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-navy-900" aria-hidden focusable="false">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 1.7 1.2.5 2.5 0 1.1-.1 2.2 0 1.4.1.8 1.1.6C20.2 21.4 23.5 17.1 23.5 12 23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

const PROVIDER_LABEL: Record<Provider, string> = {
  google: "Google",
  github: "GitHub",
};

/**
 * Tombol login sosial Supabase OAuth → /auth/callback.
 * Bila provider belum diaktifkan pemilik di dashboard Supabase, Supabase
 * mengembalikan error dan pesan jujurnya ditampilkan di sini (bukan diam).
 */
export function SocialButtons() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Provider | null>(null);

  async function signIn(provider: Provider) {
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Backend belum dikonfigurasi di lingkungan ini.");
      return;
    }
    setBusy(provider);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (oauthError) {
        setError(
          `Login dengan ${PROVIDER_LABEL[provider]} belum dapat digunakan: ${oauthError.message}. Provider ini perlu diaktifkan dulu oleh pemilik platform di dashboard Supabase.`
        );
        setBusy(null);
      }
      // Sukses: browser dialihkan ke penyedia OAuth oleh Supabase.
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : `Login dengan ${PROVIDER_LABEL[provider]} gagal dimulai.`
      );
      setBusy(null);
    }
  }

  const buttonClass =
    "flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-navy-200 bg-white px-4 py-3 font-bold text-navy-800 hover:bg-navy-50 disabled:opacity-60";

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className={buttonClass} disabled={busy !== null} onClick={() => signIn("google")}>
          <GoogleIcon />
          Google
        </button>
        <button type="button" className={buttonClass} disabled={busy !== null} onClick={() => signIn("github")}>
          <GithubIcon />
          GitHub
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Pemisah "atau" + tombol sosial, sesuai mockup. */
export function SocialLoginBlock() {
  return (
    <div className="mt-6">
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-navy-100" />
        <span className="text-sm text-navy-500">atau lanjut dengan</span>
        <span className="h-px flex-1 bg-navy-100" />
      </div>
      <div className="mt-4">
        <SocialButtons />
      </div>
    </div>
  );
}
