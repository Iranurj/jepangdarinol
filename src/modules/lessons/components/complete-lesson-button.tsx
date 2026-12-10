"use client";

import { useState, useTransition } from "react";
import { completeLessonAction } from "@/modules/lessons/actions";
import { primaryButtonClass } from "@/components/ui/classes";

export function CompleteLessonButton({
  lessonId,
  completed,
  className,
}: {
  lessonId: string;
  completed: boolean;
  /** Gaya tombol alternatif (mis. merah brand di halaman pelajaran baru). */
  className?: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(completed);

  if (done) {
    return (
      <p className="inline-flex min-h-[44px] items-center rounded-xl bg-green-50 px-5 py-2 font-bold text-success">
        ✓ Pelajaran ini sudah selesai
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className={className ?? primaryButtonClass}
        onClick={() =>
          startTransition(async () => {
            const result = await completeLessonAction(lessonId);
            if (result.error) setMessage(result.error);
            else {
              setDone(true);
              setMessage(result.message ?? null);
            }
          })
        }
      >
        {pending ? "Menyimpan…" : "Tandai selesai"}
      </button>
      {message && (
        <p role="status" className="mt-2 text-sm text-navy-700">
          {message}
        </p>
      )}
    </div>
  );
}
