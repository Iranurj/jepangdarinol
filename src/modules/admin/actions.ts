"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import { logAudit } from "@/services/audit-service";
import { updateProfileRole } from "@/repositories/profile-repository";
import {
  createSubscriptionForPayment,
  getPaymentById,
  markPaymentPaid,
  setPaymentStatus,
} from "@/repositories/subscription-repository";
import {
  announcementSchema,
  type AnnouncementInput,
} from "@/lib/validation/content";
import type { ActionResult } from "@/modules/courses/actions";
import type { UserRole } from "@/types";

async function requireAdmin(): Promise<
  { ok: true; userId: string } | { ok: false; result: ActionResult }
> {
  if (!isSupabaseConfigured()) {
    return { ok: false, result: { error: "Backend belum dikonfigurasi." } };
  }
  const current = await getCurrentUser();
  if (!current) return { ok: false, result: { error: "Kamu harus masuk dulu." } };
  if (current.profile.role_id !== "ADMIN") {
    return { ok: false, result: { error: "Hanya admin yang boleh melakukan ini." } };
  }
  return { ok: true, userId: current.user.id };
}

const ROLES: UserRole[] = ["STUDENT", "INSTRUCTOR", "ADMIN"];

export async function updateUserRoleAction(
  userId: string,
  role: string
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.result;
  if (!ROLES.includes(role as UserRole)) return { error: "Peran tidak valid." };
  if (userId === admin.userId && role !== "ADMIN") {
    return { error: "Admin tidak dapat menurunkan perannya sendiri." };
  }
  const supabase = await createClient();
  try {
    await updateProfileRole(supabase, userId, role as UserRole);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal mengubah peran." };
  }
  await logAudit(supabase, {
    actorId: admin.userId,
    action: "update_role",
    entity: "profiles",
    entityId: userId,
    after: { role_id: role },
  });
  revalidatePath("/admin/users");
  return { message: "Peran pengguna diperbarui." };
}

/**
 * Konfirmasi pembayaran manual oleh admin.
 * Ini SATU-SATUNYA jalur UI yang boleh mengubah pembayaran menjadi paid —
 * dan hanya setelah admin memeriksa bukti transfer. Penulisan memakai
 * klien service role karena RLS melarang klien biasa menulis payments.
 */
export async function confirmPaymentAction(
  paymentId: string
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.result;
  if (!isAdminClientConfigured()) {
    return {
      error:
        "SUPABASE_SERVICE_ROLE_KEY belum diisi di env server; konfirmasi pembayaran dinonaktifkan demi keamanan.",
    };
  }
  const adminDb = createAdminClient();
  const payment = await getPaymentById(adminDb, paymentId);
  if (!payment) return { error: "Pembayaran tidak ditemukan." };
  if (payment.status === "paid") {
    return { error: "Pembayaran ini sudah berstatus paid." };
  }
  if (payment.status !== "pending") {
    return { error: `Pembayaran berstatus ${payment.status}; tidak dapat dikonfirmasi.` };
  }
  try {
    await markPaymentPaid(adminDb, paymentId);
    await createSubscriptionForPayment(adminDb, {
      userId: payment.user_id,
      planId: payment.plan_id,
      paymentId,
    });
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Gagal mengonfirmasi pembayaran.",
    };
  }
  const supabase = await createClient();
  await logAudit(supabase, {
    actorId: admin.userId,
    action: "confirm_payment",
    entity: "payments",
    entityId: paymentId,
    before: { status: payment.status },
    after: { status: "paid" },
  });
  revalidatePath("/admin/payments");
  revalidatePath("/admin");
  return { message: "Pembayaran dikonfirmasi; langganan pengguna sudah aktif." };
}

export async function rejectPaymentAction(
  paymentId: string
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.result;
  if (!isAdminClientConfigured()) {
    return { error: "SUPABASE_SERVICE_ROLE_KEY belum diisi di env server." };
  }
  const adminDb = createAdminClient();
  const payment = await getPaymentById(adminDb, paymentId);
  if (!payment) return { error: "Pembayaran tidak ditemukan." };
  if (payment.status !== "pending") {
    return { error: `Pembayaran berstatus ${payment.status}; tidak dapat ditolak.` };
  }
  try {
    await setPaymentStatus(adminDb, paymentId, "failed");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal menolak pembayaran." };
  }
  const supabase = await createClient();
  await logAudit(supabase, {
    actorId: admin.userId,
    action: "reject_payment",
    entity: "payments",
    entityId: paymentId,
    before: { status: "pending" },
    after: { status: "failed" },
  });
  revalidatePath("/admin/payments");
  return { message: "Pembayaran ditandai gagal." };
}

export async function createAnnouncementAction(
  input: AnnouncementInput
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.result;
  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("announcements").insert({
    title: parsed.data.title,
    body: parsed.data.body,
    is_published: false,
    created_by: admin.userId,
  });
  if (error) return { error: `Gagal membuat pengumuman: ${error.message}` };
  revalidatePath("/admin/announcements");
  return { message: "Pengumuman dibuat sebagai draft." };
}

export async function toggleAnnouncementAction(
  id: string,
  published: boolean
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin.ok) return admin.result;
  const supabase = await createClient();
  const { error } = await supabase
    .from("announcements")
    .update({
      is_published: published,
      published_at: published ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) return { error: `Gagal mengubah pengumuman: ${error.message}` };
  await logAudit(supabase, {
    actorId: admin.userId,
    action: published ? "publish" : "unpublish",
    entity: "announcements",
    entityId: id,
  });
  revalidatePath("/admin/announcements");
  return { message: published ? "Pengumuman diterbitkan." : "Pengumuman dijadikan draft." };
}
