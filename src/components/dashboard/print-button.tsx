"use client";

import { Printer } from "lucide-react";

/** Tombol cetak / simpan PDF memakai dialog cetak browser. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 font-bold text-white hover:bg-brand-600"
    >
      <Printer className="h-5 w-5" aria-hidden />
      Cetak / Unduh PDF
    </button>
  );
}
