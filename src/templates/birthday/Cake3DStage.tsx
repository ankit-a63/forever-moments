import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Scissors, Sparkles } from 'lucide-react';

interface Cake3DStageProps {
  cakeTheme: 'royal-chocolate' | 'strawberry-cream' | 'champagne-vanilla' | 'midnight-berry';
  cakeMessage: string;
  recipientName?: string;
  onContinue: () => void;
}

const PALETTES = {
  'royal-chocolate': {
    top: '#7B463F',
    side: 'linear-gradient(90deg, #3D1F1C 0%, #6A3B35 45%, #381C19 100%)',
    frosting: '#F8D7E0',
    pearl: '#F2DFB1',
  },
  'strawberry-cream': {
    top: '#FF7EA5',
    side: 'linear-gradient(90deg, #C92A63 0%, #FF6B9A 45%, #B82358 100%)',
    frosting: '#FFF7FA',
    pearl: '#FFD6E5',
  },
  'champagne-vanilla': {
    top: '#F7E7C6',
    side: 'linear-gradient(90deg, #C7A66B 0%, #F4E4C1 45%, #B89456 100%)',
    frosting: '#FFFFFF',
    pearl: '#D8B467',
  },
  'midnight-berry': {
    top: '#4F3482',
    side: 'linear-gradient(90deg, #241642 0%, #5B3E96 45%, #1E1238 100%)',
    frosting: '#E5D9FF',
    pearl: '#F2DFB1',
  },
};

export function Cake3DStage({ cakeTheme, cakeMessage, recipientName, onContinue }: Cake3DStageProps) {
  const [litCandles, setLitCandles] = useState(true);
  const [cakeCut, setCakeCut] = useState(false);

  const p = PALETTES[cakeTheme] ?? PALETTES['royal-chocolate'];

  function handleCutCake() {
    setCakeCut(true);
    setLitCandles(false);
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.55 },
      colors: ['#ED185F', '#F2DFB1', '#FF8FAB', '#FFFFFF'],
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-3xl border border-[#D8B467]/40 bg-[radial-gradient(circle_at_50%_30%,rgba(242,223,177,0.14),rgba(255,255,255,0.06)_70%)] p-6 sm:p-10 text-center text-white backdrop-blur-xl shadow-2xl"
    >
      <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#F2DFB1]">
        Make a Birthday Wish
      </p>
      <h2 className="mt-1.5 font-display text-3xl sm:text-5xl font-bold">
        {cakeCut
          ? `Happy Birthday, ${recipientName || 'Star'}!`
          : litCandles
            ? 'Close Your Eyes & Blow Out the Candles'
            : 'Now Slice the Cake!'}
      </h2>
      <p className="mt-1.5 font-handwriting text-2xl text-[#F2DFB1]">
        {cakeMessage || 'May every wish tonight come true'}
      </p>

      {/* Volumetric 3D Tiered Cake Stage */}
      <div className="relative mx-auto my-9 flex h-72 w-72 flex-col items-center justify-end select-none">
        {/* Warm Candlelight Glow Aura */}
        {litCandles && !cakeCut && (
          <motion.div
            animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="pointer-events-none absolute top-0 h-32 w-48 rounded-full bg-amber-400/25 blur-2xl"
          />
        )}

        {/* 3 Candles */}
        <div className="relative z-20 -mb-3 flex items-end gap-6">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setLitCandles((v) => !v)}
              aria-label={litCandles ? 'Blow out candle' : 'Relight candle'}
              className="group relative flex flex-col items-center focus:outline-none"
            >
              {/* Flame or rising smoke */}
              <div className="flex h-8 items-end justify-center">
                {litCandles && !cakeCut ? (
                  <motion.span
                    animate={{ scale: [1, 1.18, 0.92, 1], rotate: [-3, 4, -2, 0] }}
                    transition={{ duration: 0.75 + idx * 0.12, repeat: Infinity }}
                    className="block h-7 w-4 rounded-[50%_50%_50%_50%/70%_70%_35%_35%] bg-gradient-to-t from-amber-500 via-yellow-300 to-white shadow-[0_0_20px_rgba(251,191,36,0.95)]"
                  />
                ) : (
                  <motion.span
                    initial={{ opacity: 0.8, y: 0 }}
                    animate={{ opacity: 0, y: -18 }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className="font-handwriting text-sm text-white/60"
                  >
                    ~
                  </motion.span>
                )}
              </div>
              <span className="h-11 w-2.5 rounded-t-sm bg-gradient-to-b from-[#FFFDF9] via-[#ED185F] to-[#FFFDF9] shadow-md" />
            </button>
          ))}
        </div>

        {/* Top 3D Cake Tier */}
        <div className="relative z-10 flex flex-col items-center">
          <div
            style={{ backgroundColor: p.frosting }}
            className="h-6 w-40 rounded-[50%] border border-white/50 shadow-inner"
          />
          <div
            style={{ background: p.side }}
            className="-mt-3 h-16 w-40 rounded-b-[40px_14px] border-x border-b border-white/15 shadow-lg relative overflow-hidden"
          >
            {/* Frosting Drip */}
            <div
              style={{ backgroundColor: p.frosting }}
              className="h-5 w-full rounded-b-[18px] opacity-95"
            />
          </div>
        </div>

        {/* Bottom 3D Cake Tier */}
        <div className="relative -mt-4 flex flex-col items-center">
          <div
            style={{ backgroundColor: p.frosting }}
            className="h-8 w-56 rounded-[50%] border border-white/50 shadow-inner"
          />
          <div
            style={{ background: p.side }}
            className="-mt-4 h-20 w-56 rounded-b-[52px_18px] border-x border-b border-white/15 shadow-2xl relative overflow-hidden"
          >
            <div
              style={{ backgroundColor: p.frosting }}
              className="h-6 w-full rounded-b-[22px] opacity-95"
            />
            {/* Gold Pearl Trim */}
            <div className="absolute bottom-2 inset-x-4 flex justify-between">
              {[...Array(11)].map((_, i) => (
                <span key={i} style={{ backgroundColor: p.pearl }} className="h-2 w-2 rounded-full shadow" />
              ))}
            </div>
          </div>

          {/* Sliding Cut Slice Animation */}
          {cakeCut && (
            <motion.div
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ x: 64, y: 12, opacity: 1, rotate: 6 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 bottom-3 z-20 flex h-16 w-14 flex-col overflow-hidden rounded-lg border border-[#F2DFB1]/60 shadow-2xl"
            >
              <div style={{ backgroundColor: p.frosting }} className="h-4 w-full" />
              <div style={{ backgroundColor: p.top }} className="flex-1 w-full border-t border-white/25" />
            </motion.div>
          )}
        </div>

        {/* Gold Pedestal Cake Stand */}
        <div className="-mt-2 flex flex-col items-center">
          <div className="h-4 w-64 rounded-[50%] bg-gradient-to-r from-[#A8823B] via-[#F2DFB1] to-[#A8823B] shadow-xl" />
          <div className="h-5 w-16 bg-gradient-to-r from-[#8D6B2E] via-[#D8B467] to-[#8D6B2E]" />
          <div className="h-2.5 w-32 rounded-full bg-gradient-to-r from-[#8D6B2E] via-[#F2DFB1] to-[#8D6B2E]" />
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setLitCandles((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
        >
          <Flame className="h-4 w-4 text-amber-300" />
          {litCandles ? 'Blow Out Candles' : 'Relight Candles'}
        </button>

        {!cakeCut ? (
          <button
            type="button"
            onClick={handleCutCake}
            className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white"
          >
            <Scissors className="h-4 w-4" />
            Slice Cake &amp; Celebrate
          </button>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 rounded-full bg-[#F2DFB1] px-8 py-3 text-sm font-bold text-[#181728] shadow-lg hover:bg-white"
          >
            <Sparkles className="h-4 w-4" />
            Pop Your 5 Wish Balloons →
          </button>
        )}
      </div>
    </motion.div>
  );
}
