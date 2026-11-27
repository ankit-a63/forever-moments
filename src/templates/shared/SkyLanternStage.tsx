import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Send, Sparkles } from 'lucide-react';

interface SkyLanternStageProps {
  recipientName?: string;
  senderName?: string;
  onReleased?: () => void;
}

/**
 * Interactive 3D Virtual Sky Lantern Stage:
 * Recipient writes their wish onto a glowing floating lantern and releases it into the night sky.
 */
export function SkyLanternStage({
  recipientName,
  senderName,
  onReleased,
}: SkyLanternStageProps) {
  const [wish, setWish] = useState('');
  const [released, setReleased] = useState(false);

  function handleRelease(e: React.FormEvent) {
    e.preventDefault();
    if (released) return;
    setReleased(true);
    confetti({
      particleCount: 80,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#FDE68A', '#F2DFB1', '#FF8FAB', '#ED185F'],
    });
    if (onReleased) {
      window.setTimeout(onReleased, 1800);
    }
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#D8B467]/45 bg-[radial-gradient(circle_at_50%_65%,rgba(245,158,11,0.22),rgba(20,13,34,0.94)_72%)] p-6 sm:p-10 text-center text-white shadow-2xl backdrop-blur-xl">
      <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#F2DFB1]">
        Virtual Wish Lantern
      </p>
      <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold">
        {released ? 'Your Wish Is Rising Into the Stars' : 'Release a Sky Lantern Tonight'}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-white/75">
        {released
          ? `Sending all our brightest wishes up with love${senderName ? ` from ${senderName}` : ''}.`
          : `Write a secret wish for your year ahead${recipientName ? `, ${recipientName}` : ''}, then release the lantern into the night sky.`}
      </p>

      {/* Floating 3D Glowing Sky Lantern */}
      <div className="relative mx-auto my-8 flex h-72 items-center justify-center overflow-hidden">
        {/* Background Distant Mini Lanterns */}
        {[
          { left: '18%', top: '20%', delay: 0 },
          { left: '78%', top: '28%', delay: 0.7 },
          { left: '32%', top: '12%', delay: 1.4 },
          { left: '66%', top: '15%', delay: 0.4 },
        ].map((mini, idx) => (
          <motion.span
            key={idx}
            animate={{ y: [-6, 6, -6], opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 4 + idx, repeat: Infinity, delay: mini.delay }}
            style={{ left: mini.left, top: mini.top }}
            className="absolute h-5 w-4 rounded-t-full bg-gradient-to-b from-amber-200 to-orange-400 shadow-[0_0_16px_rgba(251,191,36,0.75)]"
          />
        ))}

        {/* Main Interactive Lantern */}
        <motion.div
          animate={
            released
              ? { y: -260, scale: 0.42, opacity: 0 }
              : { y: [-7, 7, -7], rotate: [-2, 2, -2] }
          }
          transition={
            released
              ? { duration: 2.2, ease: [0.22, 1, 0.36, 1] }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative flex flex-col items-center"
        >
          {/* Warm Glow Aura */}
          <div className="pointer-events-none absolute -inset-6 rounded-full bg-amber-400/25 blur-2xl" />

          {/* Lantern Paper Body */}
          <div className="relative flex h-44 w-36 flex-col items-center justify-center rounded-t-[2.6rem] rounded-b-xl border border-amber-200/60 bg-gradient-to-b from-[#FFEDD5] via-[#F59E0B] to-[#B45309] p-4 shadow-[0_0_50px_rgba(245,158,11,0.6)]">
            <p className="font-handwriting text-xl font-bold leading-snug text-[#3B1707] line-clamp-3">
              {wish.trim() || 'Always shine bright ✨'}
            </p>
            {/* Inner Flame */}
            <div className="mt-auto flex h-7 w-7 items-center justify-center rounded-full bg-yellow-100/90 shadow-[0_0_18px_#FFF]">
              <Flame className="h-4 w-4 text-orange-600" />
            </div>
          </div>
          <div className="h-1.5 w-24 rounded-b-full border border-amber-200/40 bg-[#451A03]" />
        </motion.div>
      </div>

      {!released ? (
        <form onSubmit={handleRelease} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
          <input
            type="text"
            maxLength={80}
            value={wish}
            onChange={(e) => setWish(e.target.value)}
            placeholder="Type your secret wish here..."
            aria-label="Write your wish on the sky lantern"
            className="flex-1 rounded-full border border-[#F2DFB1]/40 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/55 focus:bg-white/15"
          />
          <button
            type="submit"
            className="fm-cta-pink inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white"
          >
            <Send className="h-4 w-4" />
            Release Lantern
          </button>
        </form>
      ) : (
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F2DFB1]/45 bg-white/10 px-6 py-2.5 text-xs font-bold text-[#F2DFB1]">
          <Sparkles className="h-4 w-4" />
          Wish Sent to the Night Sky
        </div>
      )}
    </div>
  );
}
