import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth/components/auth-forms";

export const metadata: Metadata = { title: "Masuk — Jepang dari Nol" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <>
      <h1 className="text-2xl font-extrabold text-navy-900">Masuk</h1>
      <p className="mb-6 mt-1 text-navy-700">Lanjutkan belajarmu dari terakhir kali.</p>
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
      <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
        <Link href="/forgot-password" className="font-semibold text-accent-600 hover:underline">
          Lupa kata sandi?
        </Link>
        <Link href="/register" className="font-semibold text-accent-600 hover:underline">
          Belum punya akun? Daftar
        </Link>
      </div>
    </>
  );
}
