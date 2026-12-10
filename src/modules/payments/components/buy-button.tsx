"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { purchasePlanAction, type PurchaseResult } from "@/modules/payments/actions";
import { primaryButtonClass } from "@/components/ui/classes";

export function BuyButton({
  planId,
  loggedIn,
}: {
  planId: string;
  loggedIn: boolean;
}) {
  const [result, setResult] = useState<PurchaseResult | null>(null);
  const [pending, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <Link href="/login" className={`${primaryButtonClass} w-full`}>
        Masuk untuk membeli
      </Link>
    );
  }

  if (result?.paymentId) {
    return (
      <div className="rounded-xl bg-navy-50 px-4 py-3 text-sm text-navy-900">
        <p className="font-bold">Pesanan dibuat — menunggu pembayaran.</p>
        <p className="mt-1">{result.instructions}</p>
        <p className="mt-2">
          Kode referensi: <strong>{result.providerRef}</strong>
        </p>
        <p className="mt-1">
          Status dapat dipantau di{" "}
          <Link href="/student/subscription" className="font-bold text-accent-600 hover:underline">
            Langganan Saya
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className={`${primaryButtonClass} w-full`}
        onClick={() =>
          startTransition(async () => setResult(await purchasePlanAction(planId)))
        }
      >
        {pending ? "Membuat pesanan…" : "Beli paket ini"}
      </button>
      {result?.error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {result.error}
        </p>
      )}
    </div>
  );
}
