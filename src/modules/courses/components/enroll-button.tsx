"use client";

import { useState, useTransition } from "react";
import { enrollAction } from "@/modules/courses/actions";
import { primaryButtonClass } from "@/components/ui/classes";

export function EnrollButton({
  courseId,
  enrolled,
}: {
  courseId: string;
  enrolled: boolean;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(enrolled);

  if (done) {
    return (
      <p className="inline-flex min-h-[44px] items-center rounded-xl bg-green-50 px-5 py-2 font-bold text-success">
        ✓ Sudah terdaftar
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        className={primaryButtonClass}
        onClick={() =>
          startTransition(async () => {
            const result = await enrollAction(courseId);
            if (result.error) setMessage(result.error);
            else setDone(true);
          })
        }
      >
        {pending ? "Memproses…" : "Daftar kursus ini"}
      </button>
      {message && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
