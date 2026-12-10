import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireRole } from "@/services/auth-service";
import { searchMaterials } from "@/repositories/search-repository";
import { BackendNotice } from "@/components/layout/backend-notice";

export const metadata: Metadata = { title: "Pencarian — Jepang dari Nol" };

export default async function StudentSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRole("STUDENT", "INSTRUCTOR", "ADMIN");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10">
        <BackendNotice />
      </main>
    );
  }

  const supabase = await createClient();
  const results = await searchMaterials(supabase, q);
  const total =
    results.modules.length +
    results.vocabulary.length +
    results.kanji.length +
    results.grammar.length;

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="text-2xl font-extrabold text-navy-900">Pencarian materi</h1>

      <form action="/student/search" method="get" role="search" className="mt-4">
        <label htmlFor="q" className="sr-only">
          Kata kunci pencarian
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Cari modul, kosakata, kanji, tata bahasa…"
          className="min-h-[44px] w-full rounded-full border border-navy-200 bg-white px-5 py-3 text-navy-900 placeholder:text-navy-400 focus:border-brand-400 focus:outline-none"
        />
      </form>

      {q.trim().length < 2 ? (
        <p className="mt-6 text-navy-600">
          Ketik minimal 2 huruf untuk mencari judul modul, kosakata (Jepang,
          romaji, atau arti), kanji, dan pola tata bahasa.
        </p>
      ) : total === 0 ? (
        <p className="mt-6 text-navy-600">
          Tidak ada hasil untuk “{q}”. Coba kata kunci lain, misalnya romaji
          atau arti Indonesianya.
        </p>
      ) : (
        <div className="mt-8 space-y-10">
          {results.modules.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-navy-900">Modul</h2>
              <ul className="mt-3 space-y-2">
                {results.modules.map((m) => (
                  <li key={m.id}>
                    <Link
                      href={`/student/modules/${m.id}`}
                      className="block rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm hover:border-brand-300"
                    >
                      <span className="font-bold text-navy-900">
                        Modul {m.code} — {m.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {results.vocabulary.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-navy-900">Kosakata</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {results.vocabulary.map((v) => {
                  const inner = (
                    <>
                      <span className="font-jp text-lg font-bold text-navy-900">{v.japanese}</span>{" "}
                      <span className="text-navy-600">{v.romaji}</span>
                      <span className="block text-sm text-navy-700">{v.meaning_id}</span>
                    </>
                  );
                  return (
                    <li
                      key={v.id}
                      className="rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm"
                    >
                      {v.module_id ? (
                        <Link href={`/student/modules/${v.module_id}`} className="block hover:opacity-80">
                          {inner}
                        </Link>
                      ) : (
                        inner
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {results.kanji.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-navy-900">Kanji</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {results.kanji.map((k) => (
                  <li
                    key={k.id}
                    className="rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm"
                  >
                    <span className="font-jp text-2xl font-bold text-navy-900">{k.character}</span>{" "}
                    <span className="text-navy-700">{k.meaning_id}</span>
                    {k.jlpt_level && (
                      <span className="ml-2 rounded-full bg-navy-100 px-2 py-0.5 text-xs font-bold text-navy-700">
                        {k.jlpt_level}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {results.grammar.length > 0 && (
            <section>
              <h2 className="text-lg font-extrabold text-navy-900">Tata Bahasa</h2>
              <ul className="mt-3 space-y-2">
                {results.grammar.map((g) => {
                  const inner = (
                    <>
                      <span className="font-jp font-bold text-navy-900">{g.pattern}</span>
                      <span className="block text-sm text-navy-700">{g.explanation_id}</span>
                    </>
                  );
                  return (
                    <li
                      key={g.id}
                      className="rounded-2xl border border-navy-100 bg-white px-5 py-4 shadow-sm"
                    >
                      {g.module_id ? (
                        <Link href={`/student/modules/${g.module_id}`} className="block hover:opacity-80">
                          {inner}
                        </Link>
                      ) : (
                        inner
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
