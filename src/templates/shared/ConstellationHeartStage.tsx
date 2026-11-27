import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Star } from 'lucide-react';

interface ConstellationHeartStageProps {
  reasons: string[];
  recipientName?: string;
  onComplete?: () => void;
}

// 6 coordinates arranged in a balanced heart shape inside a 320x250 viewBox
const HEART_STARS = [
  { x: 160, y: 78 },
  { x: 105, y: 42 },
  { x: 52, y: 88 },
  { x: 160, y: 205 },
  { x: 268, y: 88 },
  { x: 215, y: 42 },
];

/**
 * Interactive Star-Map Heart Constellation:
 * Tapping each star lights it up, reveals a memory/reason, and draws glowing
 * constellation lines until a complete glowing heart is formed.
 */
export function ConstellationHeartStage({
  reasons,
  recipientName,
  onComplete,
}: ConstellationHeartStageProps) {
  const [litStars, setLitStars] = useState<number[]>([]);
  const [activeNote, setActiveNote] = useState<string>('Tap each glowing star to connect our constellation heart.');

  const safeReasons = reasons.filter(Boolean).length
    ? reasons.filter(Boolean)
    : ['Your kindness', 'Your smile', 'Our inside jokes', 'Every quiet evening', 'Your courage', 'Forever us'];

  function handleTapStar(idx: number) {
    if (!litStars.includes(idx)) {
      const next = [...litStars, idx];
      setLitStars(next);
      setActiveNote(safeReasons[idx % safeReasons.length]);

      if (next.length === HEART_STARS.length) {
        confetti({ particleCount: 95, spread: 80, origin: { y: 0.55 } });
        onComplete?.();
      }
    } else {
      setActiveNote(safeReasons[idx % safeReasons.length]);
    }
  }

  const allLit = litStars.length === HEART_STARS.length;

  return (
    <div className="rounded-3xl border border-[#D8B467]/40 bg-[radial-gradient(circle_at_50%_40%,rgba(107,63,160,0.28),rgba(20,13,34,0.95)_75%)] p-6 sm:p-9 text-center text-white shadow-2xl backdrop-blur-xl">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
        Sky of Memories · {litStars.length}/{HEART_STARS.length} Stars Lit
      </p>
      <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
        Connect {recipientName ? `${recipientName}'s` : 'Our'} Heart Constellation
      </h2>

      <div className="relative mx-auto mt-5 max-w-sm">
        <svg viewBox="0 0 320 240" className="w-full overflow-visible">
          {/* Constellation connecting lines */}
          {allLit && (
            <motion.polygon
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              style={{ transformOrigin: '160px 120px' }}
              points={HEART_STARS.map((s) => `${s.x},${s.y}`).join(' ')}
              fill="rgba(237, 24, 95, 0.14)"
              stroke="#F2DFB1"
              strokeWidth="2.5"
            />
          )}

          {!allLit &&
            litStars.length > 1 &&
            litStars.slice(1).map((starIdx, i) => {
              const prev = HEART_STARS[litStars[i]];
              const curr = HEART_STARS[starIdx];
              return (
                <line
                  key={`${litStars[i]}-${starIdx}`}
                  x1={prev.x}
                  y1={prev.y}
                  x2={curr.x}
                  y2={curr.y}
                  stroke="#F2DFB1"
                  strokeOpacity="0.65"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              );
            })}

          {HEART_STARS.map((star, idx) => {
            const isLit = litStars.includes(idx);
            return (
              <g
                key={idx}
                onClick={() => handleTapStar(idx)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Tap star ${idx + 1}`}
              >
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={isLit ? 18 : 14}
                  fill={isLit ? 'rgba(237,24,95,0.35)' : 'rgba(242,223,177,0.16)'}
                />
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={isLit ? 8 : 6}
                  fill={isLit ? '#ED185F' : '#F2DFB1'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mx-auto mt-3 max-w-md rounded-2xl border border-[#F2DFB1]/35 bg-white/10 p-4">
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F2DFB1]">
          {allLit ? <Sparkles className="h-3.5 w-3.5" /> : <Star className="h-3.5 w-3.5" />}
          {allLit ? 'Heart Constellation Complete!' : 'Star Memory'}
        </div>
        <p className="mt-1.5 font-handwriting text-2xl text-white">{activeNote}</p>
      </div>
    </div>
  );
}
