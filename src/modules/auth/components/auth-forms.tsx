"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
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
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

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
        <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email")} />
        {errors.email && <p className={fieldErrorClass}>{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Kata sandi</label>
        <input id="password" type="password" autoComplete="current-password" className={inputClass} {...register("password")} />
        {errors.password && <p className={fieldErrorClass}>{errors.password.message}</p>}
      </div>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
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
        <input id="displayName" type="text" autoComplete="name" className={inputClass} {...register("displayName")} />
        {errors.displayName && <p className={fieldErrorClass}>{errors.displayName.message}</p>}
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email")} />
        {errors.email && <p className={fieldErrorClass}>{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Kata sandi</label>
        <input id="password" type="password" autoComplete="new-password" className={inputClass} {...register("password")} />
        {errors.password && <p className={fieldErrorClass}>{errors.password.message}</p>}
      </div>
      <div>
        <label htmlFor="confirmPassword" className={labelClass}>Ulangi kata sandi</label>
        <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} {...register("confirmPassword")} />
        {errors.confirmPassword && <p className={fieldErrorClass}>{errors.confirmPassword.message}</p>}
      </div>
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Memproses…" : "Daftar"}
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
