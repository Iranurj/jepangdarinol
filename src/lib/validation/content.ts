import { z } from "zod";

/** Skema form CMS (pengajar/admin) — divalidasi ulang di server action. */

export const courseSchema = z.object({
  title: z.string().min(3, "Judul kursus minimal 3 karakter").max(120),
  slug: z
    .string()
    .min(3, "Slug minimal 3 karakter")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  description: z.string().max(1000).optional().default(""),
});

export const moduleSchema = z.object({
  levelId: z.string().uuid("Level tidak valid"),
  code: z.string().min(1, "Kode modul wajib diisi").max(20),
  title: z.string().min(3, "Judul modul minimal 3 karakter").max(160),
  summary: z.string().max(1000).optional().default(""),
  isFree: z.boolean().default(false),
});

export const lessonSchema = z.object({
  moduleId: z.string().uuid("Modul tidak valid"),
  title: z.string().min(3, "Judul pelajaran minimal 3 karakter").max(160),
  lessonType: z.enum(["video", "text", "audio", "mixed"]).default("mixed"),
  videoRef: z.string().max(300).optional().default(""),
  body: z.string().max(20000).optional().default(""),
  isPreview: z.boolean().default(false),
});

export const quizSchema = z.object({
  moduleId: z.string().uuid("Modul tidak valid"),
  title: z.string().min(3, "Judul kuis minimal 3 karakter").max(160),
  quizType: z.enum(["practice", "exam_simulation"]).default("practice"),
});

export const questionSchema = z.object({
  quizId: z.string().uuid("Kuis tidak valid"),
  section: z
    .enum(["moji_goi", "bunpou", "dokkai", "choukai", "kaiwa_hyougen"])
    .default("moji_goi"),
  questionText: z.string().min(3, "Soal minimal 3 karakter").max(2000),
  options: z
    .array(
      z.object({
        label: z.enum(["A", "B", "C", "D"]),
        optionText: z.string().min(1, "Teks pilihan wajib diisi").max(500),
        explanation: z.string().max(1000).optional().default(""),
      })
    )
    .length(4, "Harus tepat 4 pilihan"),
  correctLabel: z.enum(["A", "B", "C", "D"]),
});

export const announcementSchema = z.object({
  title: z.string().min(3, "Judul pengumuman minimal 3 karakter").max(160),
  body: z.string().min(3, "Isi pengumuman minimal 3 karakter").max(5000),
});

export type CourseInput = z.infer<typeof courseSchema>;
export type ModuleInput = z.infer<typeof moduleSchema>;
export type LessonInput = z.infer<typeof lessonSchema>;
export type QuizInput = z.infer<typeof quizSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type AnnouncementInput = z.infer<typeof announcementSchema>;
