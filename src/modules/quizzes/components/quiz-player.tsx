"use client";

import { useMemo, useState, useTransition } from "react";
import type { QuizWithQuestions } from "@/repositories/course-repository";
import { submitQuizAction, type SubmitQuizResult } from "@/modules/quizzes/actions";
import { primaryButtonClass } from "@/components/ui/classes";

/**
 * Pemain kuis mode latihan: pilih jawaban → pembahasan Bahasa Indonesia
 * per pilihan tampil segera → lanjut. Di akhir, jawaban dikirim ke server
 * untuk dinilai ulang dan disimpan sebagai quiz_attempts + quiz_answers.
 */
export function QuizPlayer({ quiz }: { quiz: QuizWithQuestions }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<SubmitQuizResult | null>(null);
  const [pending, startTransition] = useTransition();

  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const selected = question ? answers[question.id] ?? null : null;
  const correctOption = useMemo(
    () => question?.answer_options.find((o) => o.is_correct) ?? null,
    [question]
  );

  if (total === 0) {
    return (
      <p className="rounded-2xl border border-navy-100 bg-navy-50 px-6 py-8 text-center text-navy-700">
        Kuis ini belum memiliki soal. Pengajar belum menambahkan soal ke kuis ini.
      </p>
    );
  }

  if (result && !result.error) {
    return (
      <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-extrabold text-navy-900">Hasil kuis</h2>
        <p className="mt-3 text-lg text-navy-900">
          Skor kamu:{" "}
          <strong>
            {result.score} / {result.maxScore}
          </strong>
          {result.passed != null &&
            (result.passed ? " — Lulus 🎉" : " — Belum mencapai ambang lulus")}
        </p>
        <p className="mt-2 text-navy-700">
          Hasil ini sudah disimpan ke riwayat belajarmu dan XP sudah ditambahkan
          untuk jawaban yang benar.
        </p>
      </div>
    );
  }

  if (!question) return null;

  const isLast = index === total - 1;

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-navy-600">
        Soal {index + 1} dari {total}
      </p>
      <h2 className="mt-2 text-xl font-bold text-navy-900">
        <span className="font-jp">{question.question_text}</span>
      </h2>

      <div className="mt-5 space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
        {question.answer_options.map((option) => {
          const isSelected = selected === option.id;
          const isCorrect = correctOption?.id === option.id;
          let cls =
            "border-navy-200 bg-white hover:border-accent-500 text-navy-900";
          if (revealed && isCorrect) cls = "border-success bg-green-50 text-navy-900";
          else if (revealed && isSelected && !isCorrect)
            cls = "border-danger bg-red-50 text-navy-900";
          else if (isSelected) cls = "border-accent-600 bg-accent-50 text-navy-900";
          return (
            <div key={option.id}>
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={revealed}
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [question.id]: option.id }))
                }
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left font-semibold ${cls}`}
              >
                <span className="font-extrabold">{option.label}.</span>
                <span className="font-jp">{option.option_text}</span>
              </button>
              {revealed && option.explanation_id && (
                <p className="mt-1 px-2 text-sm text-navy-700">
                  {isCorrect ? "✓ " : "✗ "}
                  {option.explanation_id}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {result?.error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {result.error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {!revealed ? (
          <button
            type="button"
            disabled={!selected}
            className={primaryButtonClass}
            onClick={() => setRevealed(true)}
          >
            Periksa jawaban
          </button>
        ) : isLast ? (
          <button
            type="button"
            disabled={pending}
            className={primaryButtonClass}
            onClick={() =>
              startTransition(async () => setResult(await submitQuizAction(quiz.id, answers)))
            }
          >
            {pending ? "Mengirim…" : "Selesai & kirim hasil"}
          </button>
        ) : (
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => {
              setIndex((i) => i + 1);
              setRevealed(false);
            }}
          >
            Soal berikutnya
          </button>
        )}
      </div>
    </div>
  );
}
