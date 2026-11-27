import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Sparkles } from 'lucide-react';

interface DateWheelStageProps {
  recipientName?: string;
}

const WHEEL_OPTIONS = [
  'Candlelight Dinner Treat',
  'Long Midnight Drive',
  'Movie Night Your Choice',
  'Favorite Dessert Run',
  'Handwritten Love Letter',
  'Surprise Warm Hugs Pass',
];

const SLICE_COLORS = ['#ED185F', '#D8B467', '#6B3FA0', '#FF5874', '#E89BAE', '#256D7B'];

/**
 * Interactive Spinning Treat / Date Wheel with spring deceleration & golden voucher reveal.
 */
export function DateWheelStage({ recipientName }: DateWheelStageProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wonOption, setWonOption] = useState<string | null>(null);

  function handleSpin() {
    if (spinning) return;
    setSpinning(true);
    const chosenIdx = Math.floor(Math.random() * WHEEL_OPTIONS.length);
    const sliceAngle = 360 / WHEEL_OPTIONS.length;
    const targetRotation = rotation + 1080 + (360 - chosenIdx * sliceAngle - sliceAngle / 2);

    setRotation(targetRotation);
    window.setTimeout(() => {
      setSpinning(false);
      setWonOption(WHEEL_OPTIONS[chosenIdx]);
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    }, 3000);
  }

  return (
    <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-8 text-center text-white backdrop-blur-xl shadow-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
        Interactive Treat Wheel
      </p>
      <h3 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
        Spin for Your Next Treat{recipientName ? `, ${recipientName}` : ''}!
      </h3>

      <div className="relative mx-auto my-7 flex h-64 w-64 items-center justify-center">
        {/* Top Pointer Triangle */}
        <div
          aria-hidden="true"
          className="absolute -top-3 z-20 h-0 w-0 border-x-[11px] border-t-[20px] border-x-transparent border-t-[#F2DFB1] drop-shadow"
        />

        {/* Spinning SVG Wheel */}
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: [0.15, 0.85, 0.25, 1] }}
          className="h-60 w-60 rounded-full border-4 border-[#F2DFB1] shadow-2xl overflow-hidden"
        >
          <svg viewBox="0 0 200 200" className="h-full w-full">
            {WHEEL_OPTIONS.map((label, i) => {
              const startAngle = (i * 60 - 90) * (Math.PI / 180);
              const endAngle = ((i + 1) * 60 - 90) * (Math.PI / 180);
              const x1 = 100 + 100 * Math.cos(startAngle);
              const y1 = 100 + 100 * Math.sin(startAngle);
              const x2 = 100 + 100 * Math.cos(endAngle);
              const y2 = 100 + 100 * Math.sin(endAngle);
              const midDeg = i * 60 + 30;
              return (
                <g key={label}>
                  <path
                    d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                    fill={SLICE_COLORS[i % SLICE_COLORS.length]}
                    stroke="#FFFDF9"
                    strokeWidth="1.5"
                  />
                  <text
                    x="100"
                    y="34"
                    fill="#FFFFFF"
                    fontSize="8.2"
                    fontWeight="bold"
                    textAnchor="middle"
                    transform={`rotate(${midDeg} 100 100)`}
                  >
                    {label.split(' ').slice(0, 2).join(' ')}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="18" fill="#181728" stroke="#F2DFB1" strokeWidth="3" />
          </svg>
        </motion.div>
      </div>

      <button
        type="button"
        disabled={spinning}
        onClick={handleSpin}
        className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        <Sparkles className="h-4 w-4" />
        {spinning ? 'Spinning...' : wonOption ? 'Spin Again' : 'Spin Our Surprise Wheel'}
      </button>

      {wonOption && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-5 max-w-sm rounded-2xl border border-[#F2DFB1]/60 bg-[#FFFDF9] p-4 text-[#181728] shadow-xl"
        >
          <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#ED185F]">
            <Gift className="h-3.5 w-3.5" /> Official Treat Voucher Unlocked
          </p>
          <p className="mt-1 font-display text-2xl font-bold">{wonOption}</p>
        </motion.div>
      )}
    </div>
  );
}
