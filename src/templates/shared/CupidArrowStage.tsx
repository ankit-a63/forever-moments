import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';

interface CupidArrowStageProps {
  recipientName?: string;
  headline?: string;
  subtext?: string;
  arrowHitMessage?: string;
  buttonLabel?: string;
  onHit: () => void;
}

/**
 * Luxury 3D Sculpted Heart & Interactive Wooden Bow Stage ("Dil Wala Tiir").
 * Supports click/tap as well as pull-back-and-release tension physics,
 * and reveals the creator's custom `arrowHitMessage` upon impact.
 */
export function CupidArrowStage({
  recipientName,
  headline = 'Aim for the Heart',
  subtext = 'Pull the bowstring down and release (or tap the arrow) to hit the heart.',
  arrowHitMessage = 'Straight to your heart! ♥',
  buttonLabel = 'Shoot Heart Arrow',
  onHit,
}: CupidArrowStageProps) {
  const [pull, setPull] = useState(0);
  const [flying, setFlying] = useState(false);
  const [hit, setHit] = useState(false);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);

  function fireArrow() {
    if (flying || hit) return;
    setPull(0.92);
    setFlying(true);

    window.setTimeout(() => {
      setHit(true);
      setFlying(false);
      confetti({
        particleCount: 130,
        spread: 95,
        origin: { y: 0.34 },
        colors: ['#ED185F', '#FF8FAB', '#F2DFB1', '#FFFFFF'],
      });
      window.setTimeout(onHit, 2100);
    }, 340);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (flying || hit) return;
    draggingRef.current = true;
    startYRef.current = e.clientY;
    setPull(0.35);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || flying || hit) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    setPull(Math.min(1, 0.35 + delta / 95));
  }

  function handlePointerUp() {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    fireArrow();
  }

  const stringY = 36 + pull * 44;
  const arrowOffsetY = pull * 38;
  const tensionPct = Math.round(pull * 100);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#D8B467]/45 bg-[radial-gradient(circle_at_50%_24%,rgba(237,24,95,0.34),rgba(26,15,30,0.94)_72%)] p-6 sm:p-10 text-center text-white shadow-2xl backdrop-blur-xl">
      <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#F2DFB1]">
        {recipientName ? `Crafted for ${recipientName}` : 'Interactive Moment'}
      </p>
      <h2 className="mt-1.5 font-display text-3xl sm:text-5xl font-bold">{headline}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-white/75">{subtext}</p>

      <div className="relative mx-auto mt-6 flex h-84 max-w-xs flex-col items-center justify-between select-none">
        {/* Sculpted Ruby-Crystal 3D Heart + Orbiting Golden Stardust */}
        <div className="relative flex h-36 items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute h-32 w-32 rounded-full border border-dashed border-[#F2DFB1]/25"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#F2DFB1] shadow-[0_0_10px_#F2DFB1]" />
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#FF8FAB]" />
          </motion.div>

          {hit && (
            <motion.span
              initial={{ scale: 0.6, opacity: 1 }}
              animate={{ scale: 3, opacity: 0 }}
              transition={{ duration: 0.75 }}
              className="absolute h-24 w-24 rounded-full border-4 border-[#F2DFB1]"
            />
          )}

          <motion.div
            animate={
              hit
                ? { scale: [1, 1.4, 1.15], rotate: [0, -8, 8, 0] }
                : { scale: [1, 1.08, 1], y: [0, -4, 0] }
            }
            transition={
              hit ? { duration: 0.45 } : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative"
          >
            <svg viewBox="0 0 120 110" className="h-28 w-28 drop-shadow-[0_16px_34px_rgba(237,24,95,0.75)]">
              <defs>
                <radialGradient id="rubyHeart3d" cx="34%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#FFC2D4" />
                  <stop offset="38%" stopColor="#ED185F" />
                  <stop offset="85%" stopColor="#8F0E3D" />
                  <stop offset="100%" stopColor="#4A0620" />
                </radialGradient>
              </defs>
              <path
                d="M60 98 C56 94 14 66 14 35 C14 17 29 6 44 6 C53 6 58 11 60 16 C62 11 67 6 76 6 C91 6 106 17 106 35 C106 66 64 94 60 98 Z"
                fill="url(#rubyHeart3d)"
                stroke="#F2DFB1"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              <ellipse cx="38" cy="27" rx="12" ry="6" transform="rotate(-28 38 27)" fill="white" fillOpacity="0.52" />
              <circle cx="80" cy="30" r="3" fill="white" fillOpacity="0.35" />
            </svg>

            {hit && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-2"
              >
                <span className="inline-block max-w-xs rounded-2xl border border-[#F2DFB1]/60 bg-[#181728]/95 px-4 py-2 font-handwriting text-2xl font-bold text-[#F2DFB1] shadow-xl">
                  {arrowHitMessage}
                </span>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Bow & Heart-Tipped Arrow ("Dil Wala Tiir") */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fireArrow();
          }}
          aria-label="Pull or click to shoot the heart arrow"
          className="relative flex h-44 w-64 cursor-grab touch-none items-center justify-center active:cursor-grabbing focus:outline-none"
        >
          {pull > 0 && !hit && (
            <span className="absolute -top-2 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
              Draw {tensionPct}%
            </span>
          )}

          <svg viewBox="0 0 240 120" className="h-32 w-60 overflow-visible">
            <path
              d={`M 24 44 Q 120 ${stringY} 216 44`}
              stroke="#F2DFB1"
              strokeWidth="2.5"
              fill="none"
            />
            <path
              d="M 20 46 Q 120 -20 220 46"
              stroke="#D89A56"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 24 44 Q 120 -13 216 44"
              stroke="#FFF4DC"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Flying Arrow with Golden Glow Trail */}
          <motion.div
            animate={
              flying
                ? { y: -225, scale: [1, 1.15, 0.9] }
                : hit
                  ? { y: -225, opacity: 0 }
                  : { y: arrowOffsetY, opacity: 1 }
            }
            transition={
              flying ? { duration: 0.32, ease: [0.15, 0.85, 0.35, 1] } : { duration: 0.12 }
            }
            className="pointer-events-none absolute top-3 flex flex-col items-center"
          >
            <svg viewBox="0 0 40 38" className="h-9 w-9 drop-shadow-[0_0_14px_rgba(237,24,95,0.95)]">
              <path
                d="M20 4 C16 0 8 1 8 9 C8 16 16 23 20 30 C24 23 32 16 32 9 C32 1 24 0 20 4 Z"
                transform="rotate(180 20 17)"
                fill="#ED185F"
                stroke="#F2DFB1"
                strokeWidth="2"
              />
            </svg>
            <div className="-mt-1 h-20 w-1.5 rounded-full bg-gradient-to-b from-[#FFF3D1] via-[#D8B467] to-[#9A6324] shadow-[0_0_12px_rgba(242,223,177,0.7)]" />
            <div className="-mt-1 flex gap-1">
              <span className="h-4 w-2 -rotate-12 rounded-sm bg-[#ED185F]" />
              <span className="h-4 w-2 rotate-12 rounded-sm bg-[#FF8FAB]" />
            </div>
          </motion.div>
        </div>
      </div>

      <button
        type="button"
        onClick={fireArrow}
        disabled={flying || hit}
        className="fm-cta-pink mt-3 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white transition disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" />
        {hit ? 'Bullseye!' : flying ? 'Shooting...' : buttonLabel}
      </button>
    </div>
  );
}
