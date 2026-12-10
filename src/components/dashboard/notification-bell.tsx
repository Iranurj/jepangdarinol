"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import {
  getNotificationStateAction,
  markAllAnnouncementsReadAction,
  type NotificationState,
} from "@/modules/notifications/actions";

/** Lonceng notifikasi: badge = jumlah pengumuman terbit yang belum dibaca (nyata dari DB). */
export function NotificationBell() {
  const [state, setState] = useState<NotificationState>({ announcements: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    getNotificationStateAction()
      .then((s) => {
        if (alive) setState(s);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && state.unread > 0) {
      // Membuka panel = menandai semua pengumuman tampil sebagai terbaca.
      setState((s) => ({
        unread: 0,
        announcements: s.announcements.map((a) => ({ ...a, read: true })),
      }));
      await markAllAnnouncementsReadAction().catch(() => undefined);
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        aria-label={`Notifikasi${state.unread > 0 ? `, ${state.unread} belum dibaca` : ""}`}
        aria-expanded={open}
        className="relative flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-800 hover:bg-navy-100"
      >
        <Bell className="h-5 w-5" aria-hidden />
        {state.unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
            {state.unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[85vw] rounded-2xl border border-navy-100 bg-white p-2 shadow-xl">
          <p className="px-3 py-2 text-sm font-extrabold text-navy-900">Pengumuman</p>
          {state.announcements.length === 0 ? (
            <p className="px-3 pb-3 text-sm text-navy-600">Belum ada pengumuman.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {state.announcements.map((a) => (
                <li key={a.id} className="rounded-xl px-3 py-2 hover:bg-navy-50">
                  <p className="text-sm font-bold text-navy-900">{a.title}</p>
                  <p className="mt-0.5 line-clamp-3 text-sm text-navy-700">{a.body}</p>
                  {a.published_at && (
                    <p className="mt-1 text-xs text-navy-500">
                      {new Date(a.published_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
