import type { Question } from "@/types";

/**
 * Penilaian kuis — fungsi murni. Kebenaran ditentukan dari data soal
 * (answer_options.is_correct), bukan dari klaim klien.
 */

export interface QuestionResult {
  question_id: string;
  selected_option_id: string | null;
  correct_option_id: string | null;
  is_correct: boolean;
}

export interface QuizScore {
  score: number;
  maxScore: number;
  passed: boolean | null;
  results: QuestionResult[];
}

export function scoreQuiz(
  questions: Question[],
  answers: Record<string, string | null>,
  options: { passScore?: number | null; maxScore?: number | null } = {}
): QuizScore {
  const results: QuestionResult[] = questions.map((q) => {
    const correct = q.answer_options.find((o) => o.is_correct) ?? null;
    const selected = answers[q.id] ?? null;
    return {
      question_id: q.id,
      selected_option_id: selected,
      correct_option_id: correct?.id ?? null,
      is_correct: Boolean(correct && selected === correct.id),
    };
  });

  const correctCount = results.filter((r) => r.is_correct).length;
  const total = questions.length;
  const scale = options.maxScore && total > 0 ? options.maxScore / total : 1;
  const score = Math.round(correctCount * scale * 100) / 100;
  const maxScore = options.maxScore ?? total;
  const passed =
    options.passScore == null ? null : score >= options.passScore;

  return { score, maxScore, passed, results };
}
