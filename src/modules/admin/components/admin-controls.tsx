"use client";

import { useState, useTransition } from "react";
import {
  confirmPaymentAction,
  createAnnouncementAction,
  rejectPaymentAction,
  updateUserRoleAction,
} from "@/modules/admin/actions";
import type { UserRole } from "@/types";
import { inputClass, labelClass, primaryButtonClass } from "@/components/ui/classes";

export function RoleSelect({
  userId,
  currentRole,
}: {
  userId: string;
  currentRole: UserRole;
}) {
  const [role, setRole] = useState<UserRole>(currentRole);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const r = await updateUserRoleAction(userId, role);
          setMessage(r.error ?? r.message ?? null);
        });
      }}
    >
      <select
        aria-label="Peran pengguna"
        className="min-h-[44px] rounded-xl border border-navy-200 px-3 py-2"
        value={role}
        onChange={(e) => setRole(e.target.value as UserRole)}
      >
        <option value="STUDENT">STUDENT</option>
        <option value="INSTRUCTOR">INSTRUCTOR</option>
        <option value="ADMIN">ADMIN</option>
      </select>
      <button
        type="submit"
        disabled={pending || role === currentRole}
        className="min-h-[44px] rounded-xl bg-navy-800 px-4 py-2 font-bold text-white disabled:opacity-50"
      >
        Simpan
      </button>
      {message && <span className="text-xs text-navy-700">{message}</span>}
    </form>
  );
}

export function PaymentActions({ paymentId }: { paymentId: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        className="min-h-[44px] rounded-xl bg-success px-4 py-2 font-bold text-white disabled:opacity-50"
        onClick={() =>
          startTransition(async () => {
            const r = await confirmPaymentAction(paymentId);
            setMessage(r.error ?? r.message ?? null);
          })
        }
      >
        Konfirmasi lunas
      </button>
      <button
        type="button"
        disabled={pending}
        className="min-h-[44px] rounded-xl border-2 border-danger px-4 py-2 font-bold text-danger disabled:opacity-50"
        onClick={() =>
          startTransition(async () => {
            const r = await rejectPaymentAction(paymentId);
            setMessage(r.error ?? r.message ?? null);
          })
        }
      >
        Tolak
      </button>
      {message && <span className="text-xs text-navy-700">{message}</span>}
    </span>
  );
}

export function AnnouncementForm() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-extrabold text-navy-900">Pengumuman baru</h2>
      {message && <p role="status" className="mt-2 rounded-xl bg-green-50 px-4 py-2 text-sm text-success">{message}</p>}
      {error && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-sm text-danger">{error}</p>}
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await createAnnouncementAction({ title, body });
            setError(r.error ?? null);
            setMessage(r.message ?? null);
            if (!r.error) {
              setTitle("");
              setBody("");
            }
          });
        }}
      >
        <div>
          <label className={labelClass} htmlFor="ann-title">Judul</label>
          <input id="ann-title" className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="ann-body">Isi</label>
          <textarea id="ann-body" className={inputClass} value={body} onChange={(e) => setBody(e.target.value)} rows={4} required />
        </div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Buat pengumuman (draft)"}
        </button>
      </form>
    </section>
  );
}
