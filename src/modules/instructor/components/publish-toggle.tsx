"use client";

import { useState, useTransition } from "react";
import { togglePublishAction } from "@/modules/instructor/actions";
import { toggleAnnouncementAction } from "@/modules/admin/actions";

/** Tombol draft ↔ publish untuk konten CMS. */
export function PublishToggle({
  table,
  id,
  published,
}: {
  table: string;
  id: string;
  published: boolean;
}) {
  const [isPublished, setIsPublished] = useState(published);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
          isPublished ? "bg-success text-white" : "bg-navy-200 text-navy-800"
        }`}
      >
        {isPublished ? "TERBIT" : "DRAFT"}
      </span>
      <button
        type="button"
        disabled={pending}
        className="font-bold text-accent-600 hover:underline disabled:opacity-60"
        onClick={() =>
          startTransition(async () => {
            const next = !isPublished;
            const result =
              table === "announcements"
                ? await toggleAnnouncementAction(id, next)
                : await togglePublishAction(table, id, next);
            if (result.error) setError(result.error);
            else {
              setError(null);
              setIsPublished(next);
            }
          })
        }
      >
        {isPublished ? "Jadikan draft" : "Terbitkan"}
      </button>
      {error && <span className="text-xs text-danger">{error}</span>}
    </span>
  );
}
