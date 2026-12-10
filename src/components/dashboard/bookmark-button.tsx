"use client";

import { useState, useTransition } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toggleBookmarkAction } from "@/modules/bookmarks/actions";

/** Tombol Simpan Pelajaran — toggle bookmark nyata (tabel user_bookmarks). */
export function BookmarkButton({
  lessonId,
  initialBookmarked,
}: {
  lessonId: string;
  initialBookmarked: boolean;
}) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={bookmarked}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleBookmarkAction(lessonId);
          if (typeof result.bookmarked === "boolean") setBookmarked(result.bookmarked);
        })
      }
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-3 font-bold disabled:opacity-60 ${
        bookmarked
          ? "bg-navy-900 text-white hover:bg-navy-700"
          : "border-2 border-navy-200 bg-white text-navy-800 hover:bg-navy-50"
      }`}
    >
      {bookmarked ? (
        <BookmarkCheck className="h-5 w-5" aria-hidden />
      ) : (
        <Bookmark className="h-5 w-5" aria-hidden />
      )}
      {bookmarked ? "Tersimpan" : "Simpan Pelajaran"}
    </button>
  );
}
