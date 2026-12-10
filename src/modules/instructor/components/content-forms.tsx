"use client";

import { useState, useTransition } from "react";
import {
  createCourseAction,
  createLessonAction,
  createModuleAction,
} from "@/modules/instructor/actions";
import type { CourseLevel, Module } from "@/types";
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/classes";

function FormShell({
  title,
  children,
  message,
  error,
}: {
  title: string;
  children: React.ReactNode;
  message: string | null;
  error: string | null;
}) {
  return (
    <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-extrabold text-navy-900">{title}</h2>
      {message && (
        <p role="status" className="mt-2 rounded-xl bg-green-50 px-4 py-2 text-sm text-success">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function CreateCourseForm() {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <FormShell title="Buat kursus baru" message={message} error={error}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await createCourseAction({ title, slug, description });
            setError(r.error ?? null);
            setMessage(r.message ?? null);
            if (!r.error) {
              setTitle("");
              setSlug("");
              setDescription("");
            }
          });
        }}
      >
        <div>
          <label className={labelClass} htmlFor="course-title">Judul</label>
          <input id="course-title" className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="course-slug">Slug (URL)</label>
          <input id="course-slug" className={inputClass} value={slug} onChange={(e) => setSlug(e.target.value)} required placeholder="jepang-dari-nol" />
        </div>
        <div>
          <label className={labelClass} htmlFor="course-desc">Deskripsi</label>
          <textarea id="course-desc" className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Buat kursus (draft)"}
        </button>
      </form>
    </FormShell>
  );
}

export function CreateModuleForm({ levels }: { levels: CourseLevel[] }) {
  const [levelId, setLevelId] = useState(levels[0]?.id ?? "");
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <FormShell title="Buat modul baru" message={message} error={error}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await createModuleAction({ levelId, code, title, summary, isFree });
            setError(r.error ?? null);
            setMessage(r.message ?? null);
            if (!r.error) {
              setCode("");
              setTitle("");
              setSummary("");
            }
          });
        }}
      >
        <div>
          <label className={labelClass} htmlFor="module-level">Level</label>
          <select id="module-level" className={inputClass} value={levelId} onChange={(e) => setLevelId(e.target.value)} required>
            {levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code} — {l.title}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="module-code">Kode</label>
            <input id="module-code" className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} required placeholder="M01" />
          </div>
          <div>
            <label className={labelClass} htmlFor="module-title">Judul</label>
            <input id="module-title" className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="module-summary">Ringkasan</label>
          <textarea id="module-summary" className={inputClass} value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
          Modul gratis
        </label>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Buat modul (draft)"}
        </button>
      </form>
    </FormShell>
  );
}

export function CreateLessonForm({ modules }: { modules: Module[] }) {
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [videoRef, setVideoRef] = useState("");
  const [body, setBody] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <FormShell title="Buat pelajaran baru" message={message} error={error}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await createLessonAction({
              moduleId,
              title,
              lessonType: videoRef ? "video" : "text",
              videoRef,
              body,
              isPreview,
            });
            setError(r.error ?? null);
            setMessage(r.message ?? null);
            if (!r.error) {
              setTitle("");
              setVideoRef("");
              setBody("");
            }
          });
        }}
      >
        <div>
          <label className={labelClass} htmlFor="lesson-module">Modul</label>
          <select id="lesson-module" className={inputClass} value={moduleId} onChange={(e) => setModuleId(e.target.value)} required>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} — {m.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="lesson-title">Judul</label>
          <input id="lesson-title" className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass} htmlFor="lesson-video">URL/ID video YouTube (opsional)</label>
          <input id="lesson-video" className={inputClass} value={videoRef} onChange={(e) => setVideoRef(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" />
        </div>
        <div>
          <label className={labelClass} htmlFor="lesson-body">Isi teks (paragraf dipisah baris kosong)</label>
          <textarea id="lesson-body" className={inputClass} value={body} onChange={(e) => setBody(e.target.value)} rows={6} />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <input type="checkbox" checked={isPreview} onChange={(e) => setIsPreview(e.target.checked)} />
          Jadikan cuplikan gratis
        </label>
        {error && <p className={fieldErrorClass}>{error}</p>}
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Menyimpan…" : "Buat pelajaran (draft)"}
        </button>
      </form>
    </FormShell>
  );
}
