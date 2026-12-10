import Link from "next/link";
import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/modules/auth/components/auth-forms";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Lupa Kata Sandi — Jepang dari Nol" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell variant="simple">
      <h1 className="text-2xl font-extrabold text-navy-900">Lupa kata sandi</h1>
      <p className="mb-6 mt-1 text-navy-700">
        Masukkan email akunmu; kami kirim tautan untuk membuat kata sandi baru.
      </p>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm">
        <Link href="/login" className="font-semibold text-accent-600 hover:underline">
          Kembali masuk
        </Link>
      </p>
    </AuthShell>
  );
}
