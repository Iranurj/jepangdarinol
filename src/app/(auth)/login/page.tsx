import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth/components/auth-forms";
import { SocialLoginBlock } from "@/modules/auth/components/social-buttons";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Masuk — Jepang dari Nol" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <AuthShell variant="login">
      <h1 className="text-3xl font-extrabold text-navy-900">Masuk ke Akun Anda</h1>
      <p className="mb-6 mt-1.5 text-navy-600">
        Masuk untuk melanjutkan perjalanan belajarmu.
      </p>
      {params.terdaftar && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-success">
          Pendaftaran diterima. Bila email konfirmasi dikirim, klik tautannya
          dulu, lalu masuk di sini.
        </p>
      )}
      {params["kata-sandi-diubah"] && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-success">
          Kata sandi berhasil diubah. Masuk dengan kata sandi baru kamu.
        </p>
      )}
      <LoginForm />
      <SocialLoginBlock />
      <p className="mt-6 text-center text-navy-700">
        Belum punya akun?{" "}
        <Link href="/register" className="font-bold text-brand-600 hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </AuthShell>
  );
}
