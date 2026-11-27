/**
 * Security, input sanitization, safe URL validation, and cryptographic helpers.
 */

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_IMAGE_SIZE_BYTES = 6 * 1024 * 1024; // 6 MB raw upload limit before client optimization

export function sanitizePlainText(input: string, maxLength = 2500): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, (ch) => (ch === '<' ? '‹' : '›'))
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpOrMediaUrl(rawUrl: string): boolean {
  if (!rawUrl || !rawUrl.trim()) return false;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('data:image/')) {
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(trimmed);
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateExternalMusicUrl(rawUrl: string): {
  valid: boolean;
  provider?: 'youtube' | 'spotify' | 'audio';
  embedUrl?: string;
  reason?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: true };

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'Please enter a valid URL starting with https://.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: 'Only secure HTTPS music links are allowed.' };
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube / youtu.be embed conversion
  if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'm.youtube.com') {
    const videoId = parsed.searchParams.get('v');
    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        valid: true,
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      };
    }
    return { valid: false, reason: 'Please provide a valid YouTube watch link (e.g. youtube.com/watch?v=...).' };
  }

  if (host === 'youtu.be') {
    const videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        valid: true,
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      };
    }
    return { valid: false, reason: 'Invalid short YouTube link.' };
  }

  // Spotify track/playlist embed conversion
  if (host === 'open.spotify.com') {
    const match = parsed.pathname.match(/^\/(track|playlist|album)\/([a-zA-Z0-9]{10,40})/);
    if (match) {
      return {
        valid: true,
        provider: 'spotify',
        embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}`,
      };
    }
    return { valid: false, reason: 'Please provide a valid open.spotify.com track, album, or playlist link.' };
  }

  // Direct royalty-free audio files
  if (/\.(mp3|ogg|wav|m4a)(\?.*)?$/i.test(parsed.pathname)) {
    return { valid: true, provider: 'audio', embedUrl: parsed.toString() };
  }

  return {
    valid: false,
    reason: 'Supported links: YouTube, Spotify, or direct HTTPS MP3/OGG/WAV audio URLs.',
  };
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
    return { valid: false, error: 'Unsupported format. Please upload JPG, PNG, WebP, or GIF images.' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'Image is larger than 6 MB. Please select a smaller photo.' };
  }
  return { valid: true };
}

/**
 * Generates an unpredictable 16-character URL-safe share code using Web Crypto.
 */
export function generateSecureShareCode(length = 14): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

/**
 * Client-side SHA-256 salted hash for Local Mode password gating.
 * In Supabase mode, password hashing & verification happens inside Edge Functions.
 */
export async function hashPasswordLocal(password: string, salt = 'fm-local-v1'): Promise<string> {
  const enc = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
