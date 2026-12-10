"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/lib/validation/auth";
import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  resetPasswordAction,
  type AuthActionResult,
} from "@/modules/auth/actions";
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/classes";

/** Gaya input halaman auth gaya mockup: ikon kiri + sudut membulat. */
const authInputClass =
  "min-h-[48px] w-full rounded-xl border border-navy-200 bg-white py-3 pl-11 pr-4 text-navy-900 placeholder:text-navy-400 focus:border-brand-400 focus:outline-none";
const authPasswordClass =
  "min-h-[48px] w-full rounded-xl border border-navy-200 bg-white py-3 pl-11 pr-12 text-navy-900 placeholder:text-navy-400 focus:border-brand-400 focus:outline-none";
const authSubmitClass =
  "inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-brand-500 px-6 py-3 font-bold text-white hover:bg-brand-600 disabled:opacity-60";

/** Input kata sandi dengan ikon gembok + tombol mata (tampil/sembunyi). */
function PasswordField({
  id,
  label,
  autoComplete,
  registration,
  error,
}: {
  id: string;
  label: string;
  autoComplete: string;
  registration: UseFormRegisterReturn;
  error?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <Lock
          className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400"
          aria-hidden
        />
        <input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          className={authPasswordClass}
          {...registration}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-navy-500 hover:bg-navy-50"
        >
          {show ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
        </button>
      </div>
      {error && <p className={fieldErrorClass}>{error}</p>}
    </div>
  );
}

function ServerMessage({ result }: { result: AuthActionResult | null }) {
  if (!result) return null;
  if (result.error)
    return (
      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-danger">
        {result.error}
      </p>
    );
  if (result.message)
    return (
      <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-success">
        {result.message}
      </p>
    );
  return null;
}

export function LoginForm() {
  const [result, setResult] = useState<AuthActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: true },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        startTransition(async () => setResult(await loginAction(values)))
      )}
    >
      <ServerMessage result={result} />
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400"
            aria-hidden
          />
          <input id="email" type="email" autoComplete="email" placeholder="nama@email.com" className={authInputClass} {...register("email")} />
        </div>
        {errors.email && <p className={fieldErrorClass}>{errors.email.message}</p>}
      </div>
      <PasswordField
        id="password"
        label="Kata sandi"
        autoComplete="current-password"
        registration={register("password")}
        error={errors.password?.message}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="rememberMe" className="flex cursor-pointer items-center gap-2 text-sm text-navy-700">
          <input
            id="rememberMe"
            type="checkbox"
            className="h-4 w-4 rounded accent-brand-500"
            {...register("rememberMe")}
          />
          Ingat saya
        </label>
        <Link href="/forgot-password" className="text-sm font-semibold text-brand-600 hover:underline">
          Lupa password?
        </Link>
      </div>
      <button type="submit" disabled={pending} className={authSubmitClass}>
        {pending ? "Memproses…" : "Masuk"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [result, setResult] = useState<AuthActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        startTransition(async () => setResult(await registerAction(values)))
      )}
    >
      <ServerMessage result={result} />
      <div>
        <label htmlFor="displayName" className={labelClass}>Nama</label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400"
            aria-hidden
          />
          <input id="displayName" type="text" autoComplete="name" placeholder="Nama kamu" className={authInputClass} {...register("displayName")} />
        </div>
        {errors.displayName && <p className={fieldErrorClass}>{errors.displayName.message}</p>}
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400"
            aria-hidden
          />
          <input id="email" type="email" autoComplete="email" placeholder="nama@email.com" className={authInputClass} {...register("email")} />
        </div>
        {errors.email && <p className={fieldErrorClass}>{errors.email.message}</p>}
      </div>
      <PasswordField
        id="password"
        label="Kata sandi"
        autoComplete="new-password"
        registration={register("password")}
        error={errors.password?.message}
      />
      <PasswordField
        id="confirmPassword"
        label="Ulangi kata sandi"
        autoComplete="new-password"
        registration={register("confirmPassword")}
        error={errors.confirmPassword?.message}
      />
      <button type="submit" disabled={pending} className={authSubmitClass}>
        {pending ? "Memproses…" : "Daftar Gratis"}
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [result, setResult] = useState<AuthActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        startTransition(async () => setResult(await forgotPasswordAction(values)))
      )}
    >
      <ServerMessage result={result} />
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email")} />
        {errors.email && <p className={fieldErrorClass}>{errors.email.message}</p>}
      </div>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Memproses…" : "Kirim tautan atur ulang"}
      </button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [result, setResult] = useState<AuthActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((values) =>
        startTransition(async () => setResult(await resetPasswordAction(values)))
      )}
    >
      <ServerMessage result={result} />
      <div>
        <label htmlFor="password" className={labelClass}>Kata sandi baru</label>
        <input id="password" type="password" autoComplete="new-password" className={inputClass} {...register("password")} />
        {errors.password && <p className={fieldErrorClass}>{errors.password.message}</p>}
      </div>
      <div>
        <label htmlFor="confirmPassword" className={labelClass}>Ulangi kata sandi baru</label>
        <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} {...register("confirmPassword")} />
        {errors.confirmPassword && <p className={fieldErrorClass}>{errors.confirmPassword.message}</p>}
      </div>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Memproses…" : "Simpan kata sandi baru"}
      </button>
    </form>
  );
}
