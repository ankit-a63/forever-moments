import { motion, useReducedMotion } from 'framer-motion';

const PETAL_COLORS = ['#FF8FAB', '#ED185F', '#F4C2CE', '#F2DFB1', '#FF9E80'];

const PETALS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  leftPct: (i * 19 + 5) % 96,
  delay: (i * 0.45) % 6,
  duration: 7 + (i % 5) * 1.4,
  size: 14 + (i % 4) * 4,
  sway: i % 2 === 0 ? 32 : -32,
  color: PETAL_COLORS[i % PETAL_COLORS.length],
}));

/**
 * Gentle drifting 3D rose & blossom petals ("fhool") across the recipient experience.
 * Pointer-events are disabled so interactive puzzles, arrows, and buttons stay unobstructed.
 */
export function FallingPetals({ enabled = true }: { enabled?: boolean }) {
  const reduceMotion = useReducedMotion();

  if (!enabled || reduceMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {PETALS.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -40, x: 0, rotate: 0, rotateX: 0, opacity: 0 }}
          animate={{
            y: ['0vh', '108vh'],
            x: [0, p.sway, -p.sway * 0.6, p.sway * 0.4],
            rotate: [0, 140, 290, 420],
            rotateX: [0, 75, 180, 320],
            opacity: [0, 0.9, 0.9, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'linear',
          }}
          style={{ left: `${p.leftPct}%`, top: '-20px', width: p.size, height: p.size }}
          className="absolute"
        >
          <svg viewBox="0 0 24 24" className="h-full w-full drop-shadow-sm" fill="none">
            <path
              d="M12 2 C17 4, 21 9, 19 15 C17 20, 12 22, 8 20 C4 18, 3 12, 6 7 C8 4, 10 2, 12 2 Z"
              fill={p.color}
              fillOpacity="0.88"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
