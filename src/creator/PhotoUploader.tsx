import { useState } from 'react';
import { ImagePlus, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import type { OccasionSlug, PhotoItem } from '@/types/gift';
import { OCCASION_MAP } from '@/data/occasions';
import { optimizePhotoFile } from '@/utils/imageOptimizer';
import { validateImageFile } from '@/utils/security';

interface PhotoUploaderProps {
  occasion: OccasionSlug;
  photos: PhotoItem[];
  onChange: (next: PhotoItem[]) => void;
  puzzlePhotoIndex?: number;
  onSelectPuzzlePhoto?: (index: number) => void;
}

export function PhotoUploader({
  occasion,
  photos,
  onChange,
  puzzlePhotoIndex,
  onSelectPuzzlePhoto,
}: PhotoUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const meta = OCCASION_MAP[occasion];
  const maxPhotos = meta.maxPhotos;

  async function handleFiles(files: FileList | null, replaceIndex?: number) {
    if (!files || files.length === 0) return;
    setError(null);
    setProcessing(true);

    try {
      const next = [...photos];
      const fileArray = Array.from(files);

      for (const file of fileArray) {
        if (replaceIndex === undefined && next.length >= maxPhotos) {
          setError(`Maximum ${maxPhotos} photo${maxPhotos > 1 ? 's' : ''} allowed for ${meta.title}.`);
          break;
        }
        const check = validateImageFile(file);
        if (!check.valid) {
          setError(check.error ?? 'Invalid photo file.');
          continue;
        }

        const optimized = await optimizePhotoFile(file);
        const item: PhotoItem = {
          id: crypto.randomUUID(),
          url: optimized.dataUrl,
          caption: replaceIndex !== undefined ? next[replaceIndex]?.caption ?? '' : '',
        };

        if (replaceIndex !== undefined) {
          next[replaceIndex] = item;
          break;
        } else {
          next.push(item);
        }
      }

      onChange(next);
    } catch {
      setError('Unable to process one of the selected images. Please try another JPG/PNG/WebP photo.');
    } finally {
      setProcessing(false);
    }
  }

  function removePhoto(index: number) {
    const next = photos.filter((_, i) => i !== index);
    onChange(next);
    if (onSelectPuzzlePhoto && puzzlePhotoIndex !== undefined && puzzlePhotoIndex >= next.length) {
      onSelectPuzzlePhoto(0);
    }
  }

  function updateCaption(index: number, caption: string) {
    const next = photos.map((p, i) => (i === index ? { ...p, caption } : p));
    onChange(next);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-brand/35 bg-ivory p-4">
        <div>
          <p className="text-sm font-semibold text-navy-950">
            Upload Personal Photos ({photos.length}/{maxPhotos})
          </p>
          <p className="text-xs text-navy-800/75">
            JPG, PNG, WebP, or GIF up to 6 MB each. Automatically optimized for fast mobile loading.
          </p>
        </div>

        {photos.length < maxPhotos && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy-950 px-5 py-2.5 text-xs font-semibold text-ivory transition hover:bg-violet-brand">
            <ImagePlus className="h-4 w-4 text-gold-brand" />
            {processing ? 'Optimizing...' : 'Add Photos'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple={maxPhotos > 1}
              onChange={(e) => void handleFiles(e.target.files)}
              className="sr-only"
            />
          </label>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-900">
          {error}
        </div>
      )}

      {photos.length === 0 ? (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-navy-950/20 bg-white p-10 text-center transition hover:border-violet-brand">
          <ImagePlus className="h-10 w-10 text-violet-brand/70" />
          <p className="mt-3 text-sm font-semibold text-navy-950">Click to select photos from your device</p>
          <p className="mt-1 text-xs text-navy-800/65">
            {occasion === 'puzzle'
              ? 'Select 1 special photo to transform into an interactive puzzle.'
              : `You can upload up to ${maxPhotos} treasured photos and add captions.`}
          </p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple={maxPhotos > 1}
            onChange={(e) => void handleFiles(e.target.files)}
            className="sr-only"
          />
        </label>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((photo, idx) => (
            <div key={photo.id} className="overflow-hidden rounded-2xl border border-navy-950/12 bg-white shadow-sm">
              <div className="relative">
                <img src={photo.url} alt={photo.caption || `Memory ${idx + 1}`} className="h-48 w-full object-cover" />
                <div className="absolute right-2.5 top-2.5 flex gap-1.5">
                  <label
                    title="Replace photo"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-navy-950/80 text-white hover:bg-violet-brand"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => void handleFiles(e.target.files, idx)}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    aria-label={`Delete photo ${idx + 1}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-600/90 text-white hover:bg-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 p-3.5">
                <input
                  type="text"
                  value={photo.caption}
                  onChange={(e) => updateCaption(idx, e.target.value)}
                  maxLength={120}
                  placeholder={`Caption for photo #${idx + 1}...`}
                  className="w-full rounded-xl border border-navy-950/15 bg-ivory px-3 py-2 text-xs text-navy-950"
                />

                {occasion === 'friendship' && onSelectPuzzlePhoto && (
                  <button
                    type="button"
                    onClick={() => onSelectPuzzlePhoto(idx)}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold transition ${
                      puzzlePhotoIndex === idx
                        ? 'bg-violet-brand text-white'
                        : 'border border-navy-950/15 bg-white text-navy-950 hover:bg-ivory'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {puzzlePhotoIndex === idx ? 'Selected for Museum Puzzle' : 'Use This Photo for Puzzle'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
