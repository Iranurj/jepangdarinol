import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "@/modules/auth/components/auth-forms";

export const metadata: Metadata = { title: "Daftar — Jepang dari Nol" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold text-navy-900">Daftar akun</h1>
      <p className="mb-6 mt-1 text-navy-700">
        Gratis untuk Fase 0 dan materi dasar. Premium bisa diaktifkan kapan saja.
      </p>
      <RegisterForm />
      <p className="mt-6 text-sm">
        <Link href="/login" className="font-semibold text-accent-600 hover:underline">
          Sudah punya akun? Masuk
        </Link>
      </p>
    </>
  );
}
