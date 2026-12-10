"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/services/auth-service";
import {
  listPublishedAnnouncements,
  listReadAnnouncementIds,
  markAnnouncementsRead,
  type AnnouncementRow,
} from "@/repositories/notification-repository";

export interface NotificationState {
  announcements: (AnnouncementRow & { read: boolean })[];
  unread: number;
}

export async function getNotificationStateAction(): Promise<NotificationState> {
  if (!isSupabaseConfigured()) return { announcements: [], unread: 0 };
  const current = await getCurrentUser();
  if (!current) return { announcements: [], unread: 0 };

  const supabase = await createClient();
  const [announcements, readIds] = await Promise.all([
    listPublishedAnnouncements(supabase),
    listReadAnnouncementIds(supabase, current.user.id),
  ]);
  const withState = announcements.map((a) => ({ ...a, read: readIds.has(a.id) }));
  return {
    announcements: withState,
    unread: withState.filter((a) => !a.read).length,
  };
}

export async function markAllAnnouncementsReadAction(): Promise<{ unread: number }> {
  if (!isSupabaseConfigured()) return { unread: 0 };
  const current = await getCurrentUser();
  if (!current) return { unread: 0 };

  const supabase = await createClient();
  const announcements = await listPublishedAnnouncements(supabase);
  await markAnnouncementsRead(
    supabase,
    current.user.id,
    announcements.map((a) => a.id)
  );
  return { unread: 0 };
}
