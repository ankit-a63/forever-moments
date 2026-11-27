/**
 * Client-side canvas image optimization to keep uploads crisp, fast, and within free-tier quotas.
 */
export async function optimizePhotoFile(
  file: File,
  maxDimension = 1400,
  quality = 0.84,
): Promise<{ dataUrl: string; blob: Blob; width: number; height: number }> {
  // Preserve animated GIFs directly if small enough
  if (file.type === 'image/gif') {
    const dataUrl = await readFileAsDataUrl(file);
    return { dataUrl, blob: file, width: 800, height: 800 };
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawDataUrl, blob: file, width, height };
  }

  ctx.drawImage(img, 0, 0, width, height);

  const outputMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
  const optimizedDataUrl = canvas.toDataURL(outputMime, quality);
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b ?? file), outputMime, quality);
  });

  return { dataUrl: optimizedDataUrl, blob, width, height };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid image data.'));
    img.src = src;
  });
}
