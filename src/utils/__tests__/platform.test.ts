import { describe, expect, it } from 'vitest';
import { OCCASIONS, createDefaultGiftPayload } from '@/data/occasions';
import { MUSIC_CATALOG, filterMusicForOccasion } from '@/music/catalog';
import { computeElapsedSince } from '@/utils/dates';
import { decodeGiftFromUrl, encodeGiftForUrl } from '@/utils/shareCodec';
import {
  generateSecureShareCode,
  isSafeHttpOrMediaUrl,
  sanitizePlainText,
  validateExternalMusicUrl,
} from '@/utils/security';

describe('Forever Moments Core Logic', () => {
  it('defines all 18 occasions with valid defaults', () => {
    expect(OCCASIONS.length).toBe(18);
    for (const occ of OCCASIONS) {
      const payload = createDefaultGiftPayload(occ.slug);
      expect(payload.occasion).toBe(occ.slug);
      expect(payload.privacy.expiryDays).toBe(90);
    }
    const ny = createDefaultGiftPayload('new-year');
    expect(ny.newYear?.targetYear).toBe('2027');
    expect(ny.newYear?.recipientRelation).toBe('partner');
  });

  it('filters Hindi and English music by occasion and mood automatically', () => {
    const hindiBday = filterMusicForOccasion(MUSIC_CATALOG, 'Hindi', 'birthday', 'celebration');
    expect(hindiBday.length).toBeGreaterThan(0);
    expect(hindiBday[0].language).toBe('Hindi');
    expect(hindiBday[0].occasions).toContain('birthday');

    const englishAnniv = filterMusicForOccasion(MUSIC_CATALOG, 'English', 'anniversary', 'romantic');
    expect(englishAnniv.length).toBeGreaterThan(0);
    expect(englishAnniv[0].language).toBe('English');
    expect(englishAnniv[0].occasions).toContain('anniversary');
  });

  it('validates external music links safely and converts YouTube/Spotify to embeds', () => {
    const yt = validateExternalMusicUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(yt.valid).toBe(true);
    expect(yt.provider).toBe('youtube');
    expect(yt.embedUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');

    const spotify = validateExternalMusicUrl('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC');
    expect(spotify.valid).toBe(true);
    expect(spotify.provider).toBe('spotify');

    const insecure = validateExternalMusicUrl('http://example.com/song.mp3');
    expect(insecure.valid).toBe(false);

    const xss = validateExternalMusicUrl('javascript:alert(1)');
    expect(xss.valid).toBe(false);
  });

  it('sanitizes plain text and validates safe URLs', () => {
    expect(sanitizePlainText('<script>alert(1)</script>Hello')).toBe('‹script›alert(1)‹/script›Hello');
    expect(isSafeHttpOrMediaUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpOrMediaUrl('https://example.com/photo.jpg')).toBe(true);
  });

  it('generates unpredictable share codes of expected length', () => {
    const a = generateSecureShareCode(14);
    const b = generateSecureShareCode(14);
    expect(a).toHaveLength(14);
    expect(a).not.toBe(b);
  });

  it('computes elapsed and future time differences accurately', () => {
    const now = new Date('2026-11-26T12:00:00Z');
    const past = computeElapsedSince('2025-11-26T12:00:00Z', now);
    expect(past.isFuture).toBe(false);
    expect(past.totalDays).toBe(365);

    const future = computeElapsedSince('2026-11-28T12:00:00Z', now);
    expect(future.isFuture).toBe(true);
    expect(future.totalDays).toBe(2);
  });

  it('encodes and decodes portable gift links cleanly across devices', async () => {
    const gift = createDefaultGiftPayload('special-someone');
    gift.shareCode = 'AbCdEf12345678';
    gift.recipientName = 'Ananya';
    gift.senderName = 'Ankit';
    if (gift.specialSomeone) {
      gift.specialSomeone.arrowMessage = 'Seedha dil tak ♥';
    }
    const { token } = await encodeGiftForUrl(gift);
    expect(token.length).toBeGreaterThan(20);
    const decoded = await decodeGiftFromUrl(`#g=${token}`, '');
    expect(decoded).not.toBeNull();
    expect(decoded?.recipientName).toBe('Ananya');
    expect(decoded?.senderName).toBe('Ankit');
    expect(decoded?.specialSomeone?.arrowMessage).toBe('Seedha dil tak ♥');
  });
});
