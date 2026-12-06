import { isSupabaseConfigured, supabase } from './supabaseClient';
import { MUSIC_CATALOG, type MusicTrack } from '@/music/catalog';
import type { GiftPayload, OccasionSlug, WeddingRsvpRecord } from '@/types/gift';
import { addDaysIso, computeNextMidnightUnlock } from '@/utils/dates';
import { encodeGiftForUrl } from '@/utils/shareCodec';
import {
  generateSecureShareCode,
  hashPasswordLocal,
  sanitizePlainText,
} from '@/utils/security';

const LOCAL_DRAFTS_KEY = 'fm_drafts_v1';
const LOCAL_PUBLISHED_KEY = 'fm_local_published_v1';
const LOCAL_RSVPS_KEY = 'fm_local_rsvps_v1';
const LOCAL_MUSIC_KEY = 'fm_custom_music_v1';
const LOCAL_ERRORS_KEY = 'fm_error_logs_v1';

export interface PublishResult {
  shareCode: string;
  shareUrl: string;
  mode: 'local' | 'supabase';
  expiresAt: string;
  warning?: string;
}

export interface FetchGiftResult {
  status: 'ok' | 'not_found' | 'expired' | 'locked_until' | 'password_required';
  gift?: GiftPayload;
  unlockAt?: string;
  mode: 'local' | 'supabase';
}

export interface AdminStats {
  totalGifts: number;
  byOccasion: Record<string, number>;
  expiredCount: number;
  reportedCount: number;
  recentGifts: Array<{
    id: string;
    shareCode: string;
    occasion: OccasionSlug;
    recipientName: string;
    senderName: string;
    createdAt: string;
    expiresAt: string;
    isReported: boolean;
    viewCount: number;
  }>;
  estimatedStorageKb: number;
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    logAppError('localStorage_write', String(err));
  }
}

export function logAppError(context: string, message: string): void {
  const existing = safeReadJson<Array<{ id: string; context: string; message: string; at: string }>>(
    LOCAL_ERRORS_KEY,
    [],
  );
  const next = [{ id: crypto.randomUUID(), context, message, at: new Date().toISOString() }, ...existing].slice(
    0,
    40,
  );
  try {
    localStorage.setItem(LOCAL_ERRORS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors while logging
  }
}

export function getAppErrors(): Array<{ id: string; context: string; message: string; at: string }> {
  return safeReadJson(LOCAL_ERRORS_KEY, []);
}

export function saveDraftLocally(draft: GiftPayload): void {
  const drafts = safeReadJson<Record<string, GiftPayload>>(LOCAL_DRAFTS_KEY, {});
  drafts[draft.id] = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  safeWriteJson(LOCAL_DRAFTS_KEY, drafts);
}

export function getDraftById(id: string): GiftPayload | null {
  const drafts = safeReadJson<Record<string, GiftPayload>>(LOCAL_DRAFTS_KEY, {});
  return drafts[id] ?? null;
}

export function getLatestDraftForOccasion(occasion: OccasionSlug): GiftPayload | null {
  const drafts = Object.values(safeReadJson<Record<string, GiftPayload>>(LOCAL_DRAFTS_KEY, {}));
  const matching = drafts
    .filter((d) => d.occasion === occasion && !d.isPublished)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return matching[0] ?? null;
}

export function listLocalDrafts(): GiftPayload[] {
  return Object.values(safeReadJson<Record<string, GiftPayload>>(LOCAL_DRAFTS_KEY, {})).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

export function deleteLocalDraft(id: string): void {
  const drafts = safeReadJson<Record<string, GiftPayload>>(LOCAL_DRAFTS_KEY, {});
  delete drafts[id];
  safeWriteJson(LOCAL_DRAFTS_KEY, drafts);
}

export async function publishGift(rawGift: GiftPayload): Promise<PublishResult> {
  const shareCode = generateSecureShareCode(14);
  const giftId = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const expiresAt = addDaysIso(rawGift.privacy.expiryDays || 90);

  let scheduledUnlockAt = rawGift.privacy.scheduledUnlockAt;
  if (rawGift.privacy.midnightUnlock && rawGift.occasion === 'birthday' && rawGift.birthday?.birthdayDate) {
    scheduledUnlockAt = computeNextMidnightUnlock(rawGift.birthday.birthdayDate) ?? undefined;
  }

  let passwordHash = rawGift.privacy.passwordHash;
  if (rawGift.privacy.passwordProtected && rawGift.privacy.passwordPlain) {
    passwordHash = await hashPasswordLocal(rawGift.privacy.passwordPlain, shareCode);
  }

  // Strip plaintext password before persisting anywhere
  const cleanPayload: GiftPayload = {
    ...rawGift,
    id: giftId,
    shareCode,
    recipientName: sanitizePlainText(rawGift.recipientName, 120),
    senderName: sanitizePlainText(rawGift.senderName, 120),
    headline: sanitizePlainText(rawGift.headline, 180),
    letter: sanitizePlainText(rawGift.letter, 5000),
    updatedAt: nowIso,
    expiresAt,
    isPublished: true,
    privacy: {
      passwordProtected: rawGift.privacy.passwordProtected,
      passwordHash,
      expiryDays: rawGift.privacy.expiryDays,
      midnightUnlock: rawGift.privacy.midnightUnlock,
      scheduledUnlockAt,
    },
  };

  const baseUrl = window.location.origin;

  const client = supabase;
  if (isSupabaseConfigured && client) {
    try {
      // Upload any base64 data-URL photos to Supabase Storage bucket `gift-photos`
      const uploadedPhotos = await Promise.all(
        cleanPayload.photos.map(async (photo, idx) => {
          if (!photo.url.startsWith('data:image/')) return photo;
          const res = await fetch(photo.url);
          const blob = await res.blob();
          const ext = blob.type.includes('webp') ? 'webp' : blob.type.includes('png') ? 'png' : 'jpg';
          const path = `${shareCode}/${idx}-${crypto.randomUUID()}.${ext}`;
          const { error: uploadErr } = await client.storage
            .from('gift-photos')
            .upload(path, blob, { contentType: blob.type, upsert: false });
          if (uploadErr) throw uploadErr;
          const { data: urlData } = client.storage.from('gift-photos').getPublicUrl(path);
          return {
            ...photo,
            url: urlData.publicUrl,
            storagePath: path,
          };
        }),
      );

      cleanPayload.photos = uploadedPhotos;
      cleanPayload.storageMode = 'supabase';

      const { error: fnError } = await client.functions.invoke('publish-gift', {
        body: {
          shareCode,
          occasion: cleanPayload.occasion,
          recipientName: cleanPayload.recipientName,
          senderName: cleanPayload.senderName,
          payload: cleanPayload,
          passwordPlain: rawGift.privacy.passwordProtected ? rawGift.privacy.passwordPlain : undefined,
          scheduledUnlockAt: scheduledUnlockAt ?? null,
          expiresAt,
        },
      });

      if (fnError) {
        // Fallback direct table insert if Edge Function not deployed yet (RLS permits anon publish)
        const { data: userRes } = await client.auth.getUser();
        const { error: insertErr } = await client.from('gifts').insert({
          id: cleanPayload.id,
          user_id: userRes?.user?.id ?? null,
          share_code: shareCode,
          occasion: cleanPayload.occasion,
          recipient_name: cleanPayload.recipientName,
          sender_name: cleanPayload.senderName,
          payload: cleanPayload,
          password_hash: passwordHash ?? null,
          has_password: Boolean(cleanPayload.privacy.passwordProtected),
          scheduled_unlock_at: scheduledUnlockAt ?? null,
          expires_at: expiresAt,
        });
        if (insertErr) throw insertErr;
      }

      // Clear old unpublished draft so creating a second surprise on the same phone starts clean
      deleteLocalDraft(rawGift.id);
      return {
        shareCode,
        shareUrl: `${baseUrl}/s/${shareCode}`,
        mode: 'supabase',
        expiresAt,
      };
    } catch (err) {
      logAppError('supabase_publish', String(err));
      throw new Error(
        'Could not publish to Supabase backend. Please verify your Supabase schema/policies or clear credentials to test in Local Mode.',
      );
    }
  }

  // Portable Serverless Mode (works across any device/phone on Vercel + Local Storage backup)
  cleanPayload.storageMode = 'local';
  const localPublished = safeReadJson<Record<string, { gift: GiftPayload; viewCount: number; reported: boolean }>>(
    LOCAL_PUBLISHED_KEY,
    {},
  );
  localPublished[shareCode] = { gift: cleanPayload, viewCount: 0, reported: false };
  safeWriteJson(LOCAL_PUBLISHED_KEY, localPublished);
  deleteLocalDraft(rawGift.id);

  const encoded = await encodeGiftForUrl(cleanPayload);
  const portableUrl = encoded.token
    ? `${baseUrl}/s/${shareCode}#g=${encoded.token}`
    : `${baseUrl}/s/${shareCode}`;

  const photoNotice =
    encoded.strippedPhotosCount > 0
      ? ` (${encoded.strippedPhotosCount} heavy photo${encoded.strippedPhotosCount > 1 ? 's' : ''} omitted so the WhatsApp link stays compact.)`
      : '';

  return {
    shareCode,
    shareUrl: portableUrl,
    mode: 'local',
    expiresAt,
    warning: `Portable Cross-Device Link Active: This private link contains your encrypted gift & music inside the URL so it opens cleanly on any phone on Vercel without needing a backend database.${photoNotice}`,
  };
}

export async function fetchPublishedGift(
  shareCode: string,
  embeddedGift?: GiftPayload | null,
): Promise<FetchGiftResult> {
  if (!shareCode || !/^[a-zA-Z0-9_-]{6,32}$/.test(shareCode)) {
    return { status: 'not_found', mode: isSupabaseConfigured ? 'supabase' : 'local' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('gifts')
        .select('id, share_code, payload, has_password, scheduled_unlock_at, expires_at, view_count')
        .eq('share_code', shareCode)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        const now = Date.now();
        if (new Date(data.expires_at).getTime() <= now) {
          return { status: 'expired', mode: 'supabase' };
        }

        if (data.scheduled_unlock_at && new Date(data.scheduled_unlock_at).getTime() > now) {
          return {
            status: 'locked_until',
            unlockAt: data.scheduled_unlock_at,
            mode: 'supabase',
          };
        }

        if (data.has_password) {
          return { status: 'password_required', mode: 'supabase' };
        }

        void supabase.rpc('increment_gift_view', { p_share_code: shareCode });

        return {
          status: 'ok',
          gift: data.payload as GiftPayload,
          mode: 'supabase',
        };
      }
      // Password-protected or expired rows are hidden by SELECT RLS; check safe public metadata RPC
      const { data: metaRows } = await supabase.rpc('get_gift_meta', { p_share_code: shareCode });
      const meta = Array.isArray(metaRows) ? metaRows[0] : metaRows;
      if (meta) {
        const now = Date.now();
        if (new Date(meta.expires_at).getTime() <= now) {
          return { status: 'expired', mode: 'supabase' };
        }
        if (meta.scheduled_unlock_at && new Date(meta.scheduled_unlock_at).getTime() > now) {
          return {
            status: 'locked_until',
            unlockAt: meta.scheduled_unlock_at,
            mode: 'supabase',
          };
        }
        if (meta.has_password) {
          return { status: 'password_required', mode: 'supabase' };
        }
      }
      if (!embeddedGift) {
        return { status: 'not_found', mode: 'supabase' };
      }
    } catch (err) {
      logAppError('supabase_fetch_gift', String(err));
      if (!embeddedGift) {
        return { status: 'not_found', mode: 'supabase' };
      }
    }
  }

  // Local Mode or Portable URL Payload lookup
  const localPublished = safeReadJson<Record<string, { gift: GiftPayload; viewCount: number; reported: boolean }>>(
    LOCAL_PUBLISHED_KEY,
    {},
  );
  const entry = localPublished[shareCode];
  const resolvedGift = entry?.gift ?? (embeddedGift?.shareCode === shareCode ? embeddedGift : null);
  if (!resolvedGift) return { status: 'not_found', mode: 'local' };

  const now = Date.now();
  if (new Date(resolvedGift.expiresAt).getTime() <= now) {
    return { status: 'expired', mode: 'local' };
  }

  if (resolvedGift.privacy.scheduledUnlockAt && new Date(resolvedGift.privacy.scheduledUnlockAt).getTime() > now) {
    return {
      status: 'locked_until',
      unlockAt: resolvedGift.privacy.scheduledUnlockAt,
      mode: 'local',
    };
  }

  if (resolvedGift.privacy.passwordProtected) {
    return { status: 'password_required', mode: 'local' };
  }

  if (entry) {
    entry.viewCount += 1;
    safeWriteJson(LOCAL_PUBLISHED_KEY, localPublished);
  }

  return { status: 'ok', gift: resolvedGift, mode: 'local' };
}

export async function unlockGiftWithPassword(
  shareCode: string,
  passwordAttempt: string,
  embeddedGift?: GiftPayload | null,
): Promise<{ ok: boolean; gift?: GiftPayload; error?: string }> {
  if (isSupabaseConfigured && supabase && !embeddedGift) {
    try {
      const { data, error } = await supabase.functions.invoke('verify-gift-password', {
        body: { shareCode, password: passwordAttempt },
      });
      if (error || !data?.ok) {
        return { ok: false, error: data?.error || 'Incorrect password. Please try again.' };
      }
      return { ok: true, gift: data.gift as GiftPayload };
    } catch (err) {
      logAppError('verify_password', String(err));
      return { ok: false, error: 'Unable to verify password right now.' };
    }
  }

  const localPublished = safeReadJson<Record<string, { gift: GiftPayload; viewCount: number; reported: boolean }>>(
    LOCAL_PUBLISHED_KEY,
    {},
  );
  const entry = localPublished[shareCode];
  const resolvedGift = entry?.gift ?? (embeddedGift?.shareCode === shareCode ? embeddedGift : null);
  if (!resolvedGift) return { ok: false, error: 'Gift not found.' };

  const attemptHash = await hashPasswordLocal(passwordAttempt, shareCode);
  if (attemptHash !== resolvedGift.privacy.passwordHash) {
    return { ok: false, error: 'Incorrect secret code. Please try again.' };
  }

  if (entry) {
    entry.viewCount += 1;
    safeWriteJson(LOCAL_PUBLISHED_KEY, localPublished);
  }
  return { ok: true, gift: resolvedGift };
}

export async function submitWeddingRsvp(
  rsvp: Omit<WeddingRsvpRecord, 'id' | 'createdAt'>,
): Promise<{ ok: boolean; mode: 'local' | 'supabase' }> {
  const record: WeddingRsvpRecord = {
    ...rsvp,
    guestName: sanitizePlainText(rsvp.guestName, 100),
    note: sanitizePlainText(rsvp.note, 500),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('gift_rsvps').insert({
      id: record.id,
      gift_id: record.giftId,
      guest_name: record.guestName,
      attending: record.attending,
      guests_count: record.guestsCount,
      note: record.note,
    });
    if (error) {
      logAppError('submit_rsvp', error.message);
      return { ok: false, mode: 'supabase' };
    }
    return { ok: true, mode: 'supabase' };
  }

  const existing = safeReadJson<WeddingRsvpRecord[]>(LOCAL_RSVPS_KEY, []);
  safeWriteJson(LOCAL_RSVPS_KEY, [record, ...existing]);
  return { ok: true, mode: 'local' };
}

export async function reportGift(shareCode: string, reason: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('gifts').update({ is_reported: true }).eq('share_code', shareCode);
    await supabase.from('gift_analytics').insert({
      share_code: shareCode,
      event_type: 'reported',
      meta: { reason: sanitizePlainText(reason, 300) },
    });
    return;
  }

  const localPublished = safeReadJson<Record<string, { gift: GiftPayload; viewCount: number; reported: boolean }>>(
    LOCAL_PUBLISHED_KEY,
    {},
  );
  if (localPublished[shareCode]) {
    localPublished[shareCode].reported = true;
    safeWriteJson(LOCAL_PUBLISHED_KEY, localPublished);
  }
}

export async function deletePublishedGift(shareCode: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { data: row } = await supabase
      .from('gifts')
      .select('payload')
      .eq('share_code', shareCode)
      .maybeSingle();

    const payload = row?.payload as GiftPayload | undefined;
    if (payload?.photos?.length) {
      const paths = payload.photos.map((p) => p.storagePath).filter((p): p is string => Boolean(p));
      if (paths.length) {
        await supabase.storage.from('gift-photos').remove(paths);
      }
    }
    const { error } = await supabase.from('gifts').delete().eq('share_code', shareCode);
    return !error;
  }

  const localPublished = safeReadJson<Record<string, { gift: GiftPayload; viewCount: number; reported: boolean }>>(
    LOCAL_PUBLISHED_KEY,
    {},
  );
  if (localPublished[shareCode]) {
    delete localPublished[shareCode];
    safeWriteJson(LOCAL_PUBLISHED_KEY, localPublished);
    return true;
  }
  return false;
}

export async function getAdminStats(): Promise<AdminStats> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('gifts')
      .select('id, share_code, occasion, recipient_name, sender_name, created_at, expires_at, is_reported, view_count')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      logAppError('admin_stats', error.message);
      throw error;
    }

    const rows = data ?? [];
    const now = Date.now();
    const byOccasion: Record<string, number> = {};
    let expiredCount = 0;
    let reportedCount = 0;

    for (const row of rows) {
      byOccasion[row.occasion] = (byOccasion[row.occasion] ?? 0) + 1;
      if (new Date(row.expires_at).getTime() <= now) expiredCount += 1;
      if (row.is_reported) reportedCount += 1;
    }

    return {
      totalGifts: rows.length,
      byOccasion,
      expiredCount,
      reportedCount,
      recentGifts: rows.map((r) => ({
        id: r.id,
        shareCode: r.share_code,
        occasion: r.occasion as OccasionSlug,
        recipientName: r.recipient_name,
        senderName: r.sender_name,
        createdAt: r.created_at,
        expiresAt: r.expires_at,
        isReported: Boolean(r.is_reported),
        viewCount: r.view_count ?? 0,
      })),
      estimatedStorageKb: rows.length * 140,
    };
  }

  const localPublished = safeReadJson<Record<string, { gift: GiftPayload; viewCount: number; reported: boolean }>>(
    LOCAL_PUBLISHED_KEY,
    {},
  );
  const entries = Object.values(localPublished);
  const now = Date.now();
  const byOccasion: Record<string, number> = {};
  let expiredCount = 0;
  let reportedCount = 0;

  for (const item of entries) {
    byOccasion[item.gift.occasion] = (byOccasion[item.gift.occasion] ?? 0) + 1;
    if (new Date(item.gift.expiresAt).getTime() <= now) expiredCount += 1;
    if (item.reported) reportedCount += 1;
  }

  const rawSize = (localStorage.getItem(LOCAL_PUBLISHED_KEY)?.length ?? 0) +
    (localStorage.getItem(LOCAL_DRAFTS_KEY)?.length ?? 0);

  return {
    totalGifts: entries.length,
    byOccasion,
    expiredCount,
    reportedCount,
    recentGifts: entries
      .map((e) => ({
        id: e.gift.id,
        shareCode: e.gift.shareCode || e.gift.id,
        occasion: e.gift.occasion,
        recipientName: e.gift.recipientName,
        senderName: e.gift.senderName,
        createdAt: e.gift.createdAt,
        expiresAt: e.gift.expiresAt,
        isReported: e.reported,
        viewCount: e.viewCount,
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    estimatedStorageKb: Math.round(rawSize / 1024),
  };
}

export function getMergedMusicCatalog(): MusicTrack[] {
  const custom = safeReadJson<MusicTrack[]>(LOCAL_MUSIC_KEY, []);
  return [...custom, ...MUSIC_CATALOG];
}

export function addCustomMusicTrack(track: MusicTrack): void {
  const custom = safeReadJson<MusicTrack[]>(LOCAL_MUSIC_KEY, []);
  safeWriteJson(LOCAL_MUSIC_KEY, [track, ...custom]);
}

export interface MyGiftSummary {
  id: string;
  shareCode: string;
  occasion: OccasionSlug;
  recipientName: string;
  senderName: string;
  createdAt: string;
  expiresAt: string;
  viewCount: number;
}

export async function fetchMyGifts(): Promise<MyGiftSummary[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes?.user?.id;
  if (!userId) return [];

  const { data, error } = await supabase
    .from('gifts')
    .select('id, share_code, occasion, recipient_name, sender_name, created_at, expires_at, view_count')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    shareCode: row.share_code,
    occasion: row.occasion as OccasionSlug,
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    viewCount: row.view_count,
  }));
}

export async function deleteOwnGift(shareCode: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  const { data: userRes } = await supabase.auth.getUser();
  if (!userRes?.user?.id) return false;

  const { error } = await supabase
    .from('gifts')
    .delete()
    .eq('share_code', shareCode)
    .eq('user_id', userRes.user.id);

  return !error;
}
