import type { GiftPayload } from '@/types/gift';

type GiftPhotoItem = GiftPayload['photos'][number];

const MAX_SHARE_URL_CHARS = 16000;
const PHOTO_BUDGET_CHARS = 12000;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function compressString(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const part = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const stream = new Blob([part]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      if (compressed.length < bytes.length) {
        return `z.${bytesToBase64Url(compressed)}`;
      }
    } catch {
      // Fallback cleanly to raw UTF-8 base64url
    }
  }
  return `u.${bytesToBase64Url(bytes)}`;
}

async function decompressString(token: string): Promise<string | null> {
  try {
    if (token.startsWith('z.') && typeof DecompressionStream !== 'undefined') {
      const compressed = base64UrlToBytes(token.slice(2));
      const part = compressed.buffer.slice(
        compressed.byteOffset,
        compressed.byteOffset + compressed.byteLength,
      ) as ArrayBuffer;
      const stream = new Blob([part]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const decompressed = new Uint8Array(await new Response(stream).arrayBuffer());
      return new TextDecoder().decode(decompressed);
    }
    if (token.startsWith('u.')) {
      return new TextDecoder().decode(base64UrlToBytes(token.slice(2)));
    }
    return new TextDecoder().decode(base64UrlToBytes(token));
  } catch {
    return null;
  }
}

async function shrinkDataUrlForShare(dataUrl: string, maxDim = 260, quality = 0.5): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || typeof document === 'undefined') {
    return dataUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Encodes a complete GiftPayload into a compact, URL-safe portable token (`#g=...`)
 * so recipients can open gifts seamlessly across devices on static hosts like Vercel
 * even when no remote database is connected.
 */
export async function encodeGiftForUrl(
  gift: GiftPayload,
): Promise<{ token: string; embeddedPhotosCount: number; strippedPhotosCount: number }> {
  const compactPhotos: GiftPhotoItem[] = [];
  let usedPhotoChars = 0;
  let strippedPhotosCount = 0;

  for (const photo of gift.photos) {
    const shrunkUrl = photo.url.startsWith('https://')
      ? photo.url
      : await shrinkDataUrlForShare(photo.url, 240, 0.46);

    if (shrunkUrl.startsWith('https://') || usedPhotoChars + shrunkUrl.length <= PHOTO_BUDGET_CHARS) {
      compactPhotos.push({ ...photo, url: shrunkUrl });
      if (!shrunkUrl.startsWith('https://')) {
        usedPhotoChars += shrunkUrl.length;
      }
    } else {
      strippedPhotosCount += 1;
    }
  }

  let candidatePhotos = compactPhotos;
  let token = '';

  while (candidatePhotos.length >= 0) {
    const candidate: GiftPayload = {
      ...gift,
      photos: candidatePhotos,
    };
    token = await compressString(JSON.stringify(candidate));
    if (token.length <= MAX_SHARE_URL_CHARS || candidatePhotos.length === 0) {
      break;
    }
    candidatePhotos = candidatePhotos.slice(0, candidatePhotos.length - 1);
    strippedPhotosCount += 1;
  }

  return {
    token,
    embeddedPhotosCount: candidatePhotos.length,
    strippedPhotosCount,
  };
}

/**
 * Extracts and decodes a portable GiftPayload token from `window.location.hash` (`#g=...`)
 * or `window.location.search` (`?g=...`).
 */
export async function decodeGiftFromUrl(hash = '', search = ''): Promise<GiftPayload | null> {
  let rawToken: string | null = null;

  if (hash) {
    const hashCleaned = hash.startsWith('#') ? hash.slice(1) : hash;
    const hashParams = new URLSearchParams(hashCleaned);
    rawToken = hashParams.get('g');
  }
  if (!rawToken && search) {
    const searchParams = new URLSearchParams(search);
    rawToken = searchParams.get('g');
  }

  if (!rawToken) return null;

  const json = await decompressString(rawToken);
  if (!json) return null;

  try {
    const parsed = JSON.parse(json) as Partial<GiftPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.occasion || !parsed.shareCode) {
      return null;
    }
    return parsed as GiftPayload;
  } catch {
    return null;
  }
}
