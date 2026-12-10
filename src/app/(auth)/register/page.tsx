import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "@/modules/auth/components/auth-forms";
import { SocialLoginBlock } from "@/modules/auth/components/social-buttons";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Daftar — Jepang dari Nol" };

export default function RegisterPage() {
  return (
    <AuthShell variant="register">
      <h1 className="text-3xl font-extrabold text-navy-900">Buat Akun Baru</h1>
      <p className="mb-6 mt-1.5 text-navy-600">
        Gratis untuk Fase 0 dan materi dasar. Premium bisa diaktifkan kapan saja.
      </p>
      <RegisterForm />
      <SocialLoginBlock />
      <p className="mt-6 text-center text-navy-700">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-bold text-brand-600 hover:underline">
          Masuk
        </Link>
      </p>
    </AuthShell>
  );
}
