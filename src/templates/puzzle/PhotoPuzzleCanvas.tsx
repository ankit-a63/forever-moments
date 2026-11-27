import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Eye, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';

interface PhotoPuzzleCanvasProps {
  imageUrl?: string;
  difficulty?: '3x3' | '4x4';
  secretMessage?: string;
  onSolved?: () => void;
}

/**
 * Interactive HTML5 Canvas Photo Puzzle.
 * Supports tap-to-swap & pointer/touch drag-to-swap, 3x3 & 4x4 grids,
 * move counter, live timer, hold-to-peek, reset, and completion celebration.
 */
export function PhotoPuzzleCanvas({
  imageUrl,
  difficulty = '3x3',
  secretMessage = 'Every piece of this memory fits perfectly with you.',
  onSolved,
}: PhotoPuzzleCanvasProps) {
  const grid = difficulty === '4x4' ? 4 : 3;
  const totalTiles = grid * grid;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const [tiles, setTiles] = useState<number[]>(() => createShuffledTiles(totalTiles));
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [dragStartIdx, setDragStartIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const [solved, setSolved] = useState(false);
  const [imageReady, setImageReady] = useState(false);

  // Load image or synthesize a romantic keepsake illustration onto an offscreen canvas
  useEffect(() => {
    let active = true;
    const src = imageUrl || createFallbackMemoryArtwork();
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      imageRef.current = img;
      setImageReady(true);
    };
    img.onerror = () => {
      if (!active) return;
      const fallback = new Image();
      fallback.onload = () => {
        imageRef.current = fallback;
        setImageReady(true);
      };
      fallback.src = createFallbackMemoryArtwork();
    };
    img.src = src;
    return () => {
      active = false;
    };
  }, [imageUrl]);

  // Reset when grid changes
  useEffect(() => {
    resetPuzzle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid]);

  // Live timer
  useEffect(() => {
    if (solved) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [solved]);

  // Draw canvas on every state change
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !imageReady) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 420;
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);

    // Center-crop square source rectangle from image
    const minSide = Math.min(img.width, img.height);
    const sxOffset = (img.width - minSide) / 2;
    const syOffset = (img.height - minSide) / 2;
    const srcTileSize = minSide / grid;
    const dstTileSize = size / grid;

    if (peeking || solved) {
      ctx.drawImage(img, sxOffset, syOffset, minSide, minSide, 0, 0, size, size);
      return;
    }

    tiles.forEach((correctTileIndex, slotIndex) => {
      const srcRow = Math.floor(correctTileIndex / grid);
      const srcCol = correctTileIndex % grid;
      const dstRow = Math.floor(slotIndex / grid);
      const dstCol = slotIndex % grid;

      const dx = dstCol * dstTileSize;
      const dy = dstRow * dstTileSize;

      ctx.drawImage(
        img,
        sxOffset + srcCol * srcTileSize,
        syOffset + srcRow * srcTileSize,
        srcTileSize,
        srcTileSize,
        dx + 1.5,
        dy + 1.5,
        dstTileSize - 3,
        dstTileSize - 3,
      );

      // Subtle border and selection highlight
      ctx.strokeStyle = selectedIdx === slotIndex ? '#D8B467' : 'rgba(250, 246, 240, 0.7)';
      ctx.lineWidth = selectedIdx === slotIndex ? 4 : 1.5;
      ctx.strokeRect(dx + 1.5, dy + 1.5, dstTileSize - 3, dstTileSize - 3);
    });
  }, [tiles, selectedIdx, peeking, solved, imageReady, grid]);

  function resetPuzzle() {
    setTiles(createShuffledTiles(totalTiles));
    setSelectedIdx(null);
    setDragStartIdx(null);
    setMoves(0);
    setSeconds(0);
    setSolved(false);
  }

  function getSlotFromPointer(clientX: number, clientY: number): number | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * grid;
    const y = ((clientY - rect.top) / rect.height) * grid;
    const col = Math.floor(x);
    const row = Math.floor(y);
    if (col < 0 || col >= grid || row < 0 || row >= grid) return null;
    return row * grid + col;
  }

  function swapSlots(a: number, b: number) {
    if (a === b || solved) return;
    const next = [...tiles];
    [next[a], next[b]] = [next[b], next[a]];
    setTiles(next);
    setMoves((m) => m + 1);
    setSelectedIdx(null);

    if (next.every((val, idx) => val === idx)) {
      setSolved(true);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      onSolved?.();
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (solved || peeking) return;
    const slot = getSlotFromPointer(e.clientX, e.clientY);
    if (slot === null) return;
    setDragStartIdx(slot);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (solved || peeking) return;
    const endSlot = getSlotFromPointer(e.clientX, e.clientY);
    if (endSlot === null) {
      setDragStartIdx(null);
      return;
    }

    if (dragStartIdx !== null && dragStartIdx !== endSlot) {
      swapSlots(dragStartIdx, endSlot);
      setDragStartIdx(null);
      return;
    }

    setDragStartIdx(null);
    // Tap-to-select, tap-second-to-swap
    if (selectedIdx === null) {
      setSelectedIdx(endSlot);
    } else if (selectedIdx === endSlot) {
      setSelectedIdx(null);
    } else {
      swapSlots(selectedIdx, endSlot);
    }
  }

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center">
      {/* Stats bar */}
      <div className="mb-3 flex w-full items-center justify-between rounded-2xl border border-gold-brand/30 bg-white/90 px-4 py-2.5 text-xs font-semibold text-navy-950 shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-violet-brand" />
          Moves: {moves}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Timer className="h-3.5 w-3.5 text-gold-brand" />
          {mins}:{secs}
        </span>
        <span className="rounded-full bg-ivory-deep px-2.5 py-0.5 text-[11px] uppercase tracking-wider">
          {difficulty}
        </span>
      </div>

      {/* Canvas Board */}
      <div className="relative w-full overflow-hidden rounded-3xl border-2 border-gold-brand/45 bg-navy-950 shadow-editorial">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="block aspect-square w-full cursor-pointer touch-none select-none"
          aria-label="Interactive photo puzzle grid. Drag or tap two tiles to swap them."
        />
        {peeking && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <span className="rounded-full bg-navy-950/85 px-3 py-1 text-xs font-medium text-gold-soft">
              Peeking original memory
            </span>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onPointerDown={() => setPeeking(true)}
          onPointerUp={() => setPeeking(false)}
          onPointerLeave={() => setPeeking(false)}
          onKeyDown={(e) => e.key === ' ' && setPeeking(true)}
          onKeyUp={() => setPeeking(false)}
          disabled={solved}
          className="inline-flex items-center gap-1.5 rounded-full border border-navy-950/15 bg-white px-4 py-2 text-xs font-semibold text-navy-950 shadow-sm transition hover:bg-ivory disabled:opacity-50"
        >
          <Eye className="h-3.5 w-3.5 text-violet-brand" />
          Hold to Peek
        </button>

        <button
          type="button"
          onClick={resetPuzzle}
          className="inline-flex items-center gap-1.5 rounded-full border border-navy-950/15 bg-white px-4 py-2 text-xs font-semibold text-navy-950 shadow-sm transition hover:bg-ivory"
        >
          <RotateCcw className="h-3.5 w-3.5 text-violet-brand" />
          Shuffle / Reset
        </button>
      </div>

      {!solved && (
        <p className="mt-2.5 text-center text-xs opacity-75">
          Tap two tiles or drag one tile onto another to restore the memory.
        </p>
      )}

      {solved && (
        <div className="mt-5 w-full rounded-2xl border border-gold-brand/45 bg-white p-5 text-center text-navy-950 shadow-editorial">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-gold-brand/20 text-gold-brand">
            <Trophy className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-brand">
            Memory Restored in {moves} Moves
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-navy-950">“{secretMessage}”</p>
        </div>
      )}
    </div>
  );
}

function createShuffledTiles(total: number): number[] {
  const arr = Array.from({ length: total }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function createFallbackMemoryArtwork(): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0B1021"/>
          <stop offset="50%" stop-color="#5B3E96"/>
          <stop offset="100%" stop-color="#E89BAE"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#bg)"/>
      <circle cx="470" cy="140" r="52" fill="#EED59B" fill-opacity="0.85"/>
      <path d="M0 440 Q180 360 320 430 T600 400 L600 600 L0 600 Z" fill="#131A35" fill-opacity="0.75"/>
      <path d="M300 220 C265 182 210 186 210 230 C210 272 260 302 300 335 C340 302 390 272 390 230 C390 186 335 182 300 220 Z" fill="#D8B467"/>
      <text x="300" y="495" text-anchor="middle" fill="#FAF6F0" font-family="Georgia, serif" font-size="30" font-weight="bold">Forever Moments</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
