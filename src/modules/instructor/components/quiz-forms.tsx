"use client";

import { useState, useTransition } from "react";
import { addQuestionAction, createQuizAction } from "@/modules/instructor/actions";
import type { Module, Quiz } from "@/types";
import { inputClass, labelClass, primaryButtonClass } from "@/components/ui/classes";

export function CreateQuizForm({ modules }: { modules: Module[] }) {
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [quizType, setQuizType] = useState<"practice" | "exam_simulation">("practice");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-extrabold text-navy-900">Buat kuis baru</h2>
      {message && <p role="status" className="mt-2 rounded-xl bg-green-50 px-4 py-2 text-sm text-success">{message}</p>}
      {error && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-sm text-danger">{error}</p>}
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await createQuizAction({ moduleId, title, quizType });
            setError(r.error ?? null);
            setMessage(r.message ?? null);
            if (!r.error) setTitle("");
          });
        }}
      >
        <div>
          <label className={labelClass} htmlFor="quiz-module">Modul</label>
          <select id="quiz-module" className={inputClass} value={moduleId} onChange={(e) => setModuleId(e.target.value)} required>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>{m.code} — {m.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="quiz-title">Judul kuis</label>
          <input id="quiz-title" className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="quiz-type">Jenis</label>
          <select id="quiz-type" className={inputClass} value={quizType} onChange={(e) => setQuizType(e.target.value as "practice" | "exam_simulation")}>
            <option value="practice">Latihan</option>
            <option value="exam_simulation">Simulasi ujian</option>
          </select>
        </div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Buat kuis (draft)"}
        </button>
      </form>
    </section>
  );
}

const LABELS = ["A", "B", "C", "D"] as const;

export function AddQuestionForm({ quizzes }: { quizzes: Quiz[] }) {
  const [quizId, setQuizId] = useState(quizzes[0]?.id ?? "");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [explanations, setExplanations] = useState<string[]>(["", "", "", ""]);
  const [correctLabel, setCorrectLabel] = useState<(typeof LABELS)[number]>("A");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-extrabold text-navy-900">Tambah soal ke kuis</h2>
      {message && <p role="status" className="mt-2 rounded-xl bg-green-50 px-4 py-2 text-sm text-success">{message}</p>}
      {error && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-sm text-danger">{error}</p>}
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await addQuestionAction({
              quizId,
              section: "moji_goi",
              questionText,
              options: LABELS.map((label, i) => ({
                label,
                optionText: options[i] ?? "",
                explanation: explanations[i] ?? "",
              })),
              correctLabel,
            });
            setError(r.error ?? null);
            setMessage(r.message ?? null);
            if (!r.error) {
              setQuestionText("");
              setOptions(["", "", "", ""]);
              setExplanations(["", "", "", ""]);
            }
          });
        }}
      >
        <div>
          <label className={labelClass} htmlFor="question-quiz">Kuis</label>
          <select id="question-quiz" className={inputClass} value={quizId} onChange={(e) => setQuizId(e.target.value)} required>
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>{q.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="question-text">Soal</label>
          <textarea id="question-text" className={inputClass} value={questionText} onChange={(e) => setQuestionText(e.target.value)} rows={2} required />
        </div>
        {LABELS.map((label, i) => (
          <div key={label} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label className={labelClass} htmlFor={`option-${label}`}>Pilihan {label}</label>
              <input id={`option-${label}`} className={inputClass} value={options[i]} onChange={(e) => setOptions((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))} required />
            </div>
            <div>
              <label className={labelClass} htmlFor={`explanation-${label}`}>Pembahasan {label} (Bahasa Indonesia)</label>
              <input id={`explanation-${label}`} className={inputClass} value={explanations[i]} onChange={(e) => setExplanations((prev) => prev.map((v, j) => (j === i ? e.target.value : v)))} />
            </div>
            <label className="flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy-900">
              <input type="radio" name="correct" checked={correctLabel === label} onChange={() => setCorrectLabel(label)} />
              Benar
            </label>
          </div>
        ))}
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Tambah soal"}
        </button>
      </form>
    </section>
  );
}
