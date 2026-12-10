import type { Metadata } from "next";
import { ResetPasswordForm } from "@/modules/auth/components/auth-forms";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Atur Ulang Kata Sandi — Jepang dari Nol" };

export default function ResetPasswordPage() {
  return (
    <AuthShell variant="simple">
      <h1 className="text-2xl font-extrabold text-navy-900">Kata sandi baru</h1>
      <p className="mb-6 mt-1 text-navy-700">
        Halaman ini dibuka dari tautan email atur ulang kata sandi.
      </p>
      <ResetPasswordForm />
    </AuthShell>
  );
}
