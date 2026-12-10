import type { SupabaseClient } from "@supabase/supabase-js";

/** Hasil pencarian materi siswa, dikelompokkan per jenis. */
export interface SearchResults {
  modules: { id: string; code: string; title: string }[];
  vocabulary: {
    id: string;
    japanese: string;
    romaji: string;
    meaning_id: string;
    module_id: string | null;
  }[];
  kanji: { id: string; character: string; meaning_id: string; jlpt_level: string | null }[];
  grammar: {
    id: string;
    pattern: string;
    explanation_id: string;
    module_id: string | null;
  }[];
}

const MODULE_LIMIT = 8;
const ITEM_LIMIT = 10;

/** Escape karakter khusus pola LIKE agar input pengguna diperlakukan literal. */
function likePattern(q: string): string {
  return `%${q.replace(/[%_\\]/g, "\\$&")}%`;
}

export async function searchMaterials(
  supabase: SupabaseClient,
  rawQuery: string
): Promise<SearchResults> {
  const q = rawQuery.trim();
  const empty: SearchResults = { modules: [], vocabulary: [], kanji: [], grammar: [] };
  if (q.length < 2) return empty;
  const pattern = likePattern(q);

  const [modules, vocabulary, kanji, grammar] = await Promise.all([
    supabase
      .from("modules")
      .select("id, code, title")
      .eq("is_published", true)
      .ilike("title", pattern)
      .limit(MODULE_LIMIT),
    supabase
      .from("vocabulary")
      .select("id, japanese, romaji, meaning_id, module_id")
      .or(
        `japanese.ilike.${pattern},romaji.ilike.${pattern},meaning_id.ilike.${pattern}`
      )
      .limit(ITEM_LIMIT),
    supabase
      .from("kanji")
      .select("id, character, meaning_id, jlpt_level")
      .or(`character.ilike.${pattern},meaning_id.ilike.${pattern}`)
      .limit(ITEM_LIMIT),
    supabase
      .from("grammar")
      .select("id, pattern, explanation_id, module_id")
      .or(`pattern.ilike.${pattern},explanation_id.ilike.${pattern}`)
      .limit(ITEM_LIMIT),
  ]);

  return {
    modules: modules.data ?? [],
    vocabulary: vocabulary.data ?? [],
    kanji: kanji.data ?? [],
    grammar: grammar.data ?? [],
  };
}
