import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';

interface ScratchRevealCardProps {
  secretText: string;
  recipientName?: string;
  onRevealed?: () => void;
}

/**
 * Interactive HTML5 Canvas Metallic Foil Scratch Card.
 * Erases gold/rose foil smoothly under pointer/touch (`destination-out`)
 * and celebrates automatically once >= 50% of the foil is scratched off.
 */
export function ScratchRevealCard({
  secretText,
  recipientName,
  onRevealed,
}: ScratchRevealCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratchingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 420;
    const h = 210;
    canvas.width = w;
    canvas.height = h;

    // Shimmering metallic rose-gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#D8B467');
    grad.addColorStop(0.35, '#F6E3B4');
    grad.addColorStop(0.68, '#E89BAE');
    grad.addColorStop(1, '#C99B45');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle sparkle dots on foil
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc((i * 47) % w, (i * 29) % h, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#181728';
    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE TO REVEAL', w / 2, h / 2 - 4);
    ctx.font = '14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Rub with your finger or mouse', w / 2, h / 2 + 22);
  }, []);

  function scratchAt(clientX: number, clientY: number) {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    checkProgress();
  }

  function checkProgress() {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const step = 16; // Sample every 4th pixel for performance
    for (let i = 3; i < pixels.length; i += step) {
      if (pixels[i] < 128) transparent += 1;
    }
    const ratio = transparent / (pixels.length / step);
    if (ratio >= 0.45) {
      revealNow();
    }
  }

  function revealNow() {
    if (revealed) return;
    setRevealed(true);
    confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
    onRevealed?.();
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="relative mx-auto h-52 w-full overflow-hidden rounded-2xl border-2 border-[#D8B467]/60 bg-[#FFFDF9] p-6 text-[#181728] shadow-2xl flex flex-col items-center justify-center">
        <Sparkles className="h-6 w-6 text-[#ED185F]" />
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#ED185F]">
          Secret Keepsake Note {recipientName ? `· For ${recipientName}` : ''}
        </p>
        <p className="mt-2 font-handwriting text-2xl sm:text-3xl font-bold leading-snug text-[#181728]">
          “{secretText}”
        </p>

        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              scratchingRef.current = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore synthetic capture failures
              }
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (scratchingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              scratchingRef.current = false;
            }}
            onPointerCancel={() => {
              scratchingRef.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            aria-label="Metallic foil scratch card. Rub to reveal hidden message."
          />
        )}
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={revealNow}
          className="mt-3 text-xs font-semibold text-[#F2DFB1]/80 underline hover:text-white"
        >
          Or tap here to reveal instantly
        </button>
      ) : (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-xs font-bold uppercase tracking-widest text-[#F2DFB1]"
        >
          Scratch Card Unlocked!
        </motion.p>
      )}
    </div>
  );
}
