import { describe, expect, it } from "vitest";
import { scoreQuiz } from "@/modules/quizzes/scoring";
import type { Question } from "@/types";

function question(id: string, correctId: string): Question {
  return {
    id,
    quiz_id: "quiz-1",
    section: "moji_goi",
    question_text: `Soal ${id}`,
    media_url: null,
    sort_order: 0,
    answer_options: ["a", "b"].map((suffix) => ({
      id: `${id}-${suffix}`,
      question_id: id,
      label: suffix === "a" ? ("A" as const) : ("B" as const),
      option_text: `Pilihan ${suffix}`,
      is_correct: `${id}-${suffix}` === correctId,
      explanation_id: null,
    })),
  };
}

const questions = [question("q1", "q1-a"), question("q2", "q2-b")];

describe("scoreQuiz", () => {
  it("semua benar → skor penuh", () => {
    const r = scoreQuiz(questions, { q1: "q1-a", q2: "q2-b" });
    expect(r.score).toBe(2);
    expect(r.maxScore).toBe(2);
    expect(r.results.every((x) => x.is_correct)).toBe(true);
  });

  it("jawaban kosong dihitung salah", () => {
    const r = scoreQuiz(questions, { q1: "q1-a" });
    expect(r.score).toBe(1);
    expect(r.results[1]?.is_correct).toBe(false);
    expect(r.results[1]?.selected_option_id).toBeNull();
  });

  it("skala maxScore diterapkan proporsional (mis. skala JFT 250)", () => {
    const r = scoreQuiz(questions, { q1: "q1-a", q2: "q2-a" }, { maxScore: 250 });
    expect(r.score).toBe(125);
    expect(r.maxScore).toBe(250);
  });

  it("passed mengikuti passScore; tanpa passScore → null", () => {
    expect(scoreQuiz(questions, { q1: "q1-a", q2: "q2-b" }).passed).toBeNull();
    expect(
      scoreQuiz(questions, { q1: "q1-a", q2: "q2-b" }, { passScore: 2 }).passed
    ).toBe(true);
    expect(
      scoreQuiz(questions, { q1: "q1-b", q2: "q2-b" }, { passScore: 2 }).passed
    ).toBe(false);
  });
});
