import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CalendarClock,
  Flame,
  GlassWater,
  RotateCw,
  Sparkles,
  Stars,
  Trophy,
  Wand2,
} from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { computeElapsedSince } from '@/utils/dates';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { SkyLanternStage } from '@/templates/shared/SkyLanternStage';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';

interface NewYearExperienceProps {
  gift: GiftPayload;
}

interface BurstPoint {
  id: number;
  xPct: number;
  yPct: number;
  color: string;
}

const BURST_COLORS = ['#F2DFB1', '#ED185F', '#38BDF8', '#A78BFA', '#34D399'];

export function NewYearExperience({ gift }: NewYearExperienceProps) {
  const data = gift.newYear ?? {
    targetYear: '2027',
    midnightHeadline: 'Here is to a bold, golden New Year ahead!',
    memoriesOfYear: [
      'Every late-night laugh that got us through the busiest weeks.',
      'Turning ordinary days into stories worth telling again.',
      'Growing stronger, kinder, and braver together.',
    ],
    resolutions: [
      'More spontaneous adventures & unforgettable trips',
      'Zero overthinking, endless peace & good health',
      'Celebrating every small win with the people we love',
    ] as [string, string, string],
    toastMessage: 'Cheers to 365 brand-new pages waiting for us!',
    fortuneWishes: [
      'Golden Opportunities & Peaceful Mornings',
      'Unexpected Joy Every Single Month',
      'Dreams Turning Real Right on Schedule',
      'Unbreakable Bonds & Endless Laughter',
    ],
  };

  const [chapter, setChapter] = useState<'fireworks' | 'toast' | 'memories' | 'wheel' | 'letter'>('fireworks');
  const [bursts, setBursts] = useState<BurstPoint[]>([]);
  const [clinked, setClinked] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [revealedWishes, setRevealedWishes] = useState<number[]>([]);

  const targetIso = `${data.targetYear || '2027'}-01-01T00:00:00`;
  const [countdown, setCountdown] = useState(() => computeElapsedSince(targetIso));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeElapsedSince(targetIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  function handleLaunchFirework(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / (rect.width || 1)) * 100));
    const yPct = Math.max(10, Math.min(82, ((e.clientY - rect.top) / (rect.height || 1)) * 100));
    const color = BURST_COLORS[bursts.length % BURST_COLORS.length];

    setBursts((prev) => [...prev.slice(-14), { id: Date.now() + Math.random(), xPct, yPct, color }]);

    confetti({
      particleCount: 55,
      spread: 85,
      startVelocity: 32,
      origin: {
        x: Math.max(0.05, Math.min(0.95, e.clientX / (window.innerWidth || 1))),
        y: Math.max(0.1, Math.min(0.85, e.clientY / (window.innerHeight || 1))),
      },
      colors: ['#F2DFB1', '#ED185F', '#60A5FA', '#FFFFFF', '#FDE047'],
    });
  }

  function handleToastClink() {
    if (clinked) return;
    setClinked(true);
    confetti({
      particleCount: 95,
      spread: 90,
      origin: { y: 0.52 },
      colors: ['#F2DFB1', '#FDE68A', '#FFFFFF', '#ED185F'],
    });
  }

  function handleSpinFortune() {
    const pool = data.fortuneWishes.length > 0 ? data.fortuneWishes : ['Endless Joy Ahead!'];
    const nextIdx = spinCount % pool.length;
    setWheelRotation((prev) => prev + 360 * 3 + 72 + nextIdx * 45);
    setSpinCount((c) => c + 1);
    window.setTimeout(() => {
      setRevealedWishes((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.58 },
        colors: ['#F2DFB1', '#ED185F', '#A78BFA'],
      });
    }, 650);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Chapter Dock */}
      <div className="mx-auto mb-8 flex max-w-3xl flex-wrap justify-center gap-1.5 rounded-2xl border border-[#F2DFB1]/25 bg-white/5 p-2 backdrop-blur-md">
        {(
          [
            ['fireworks', '01 · Midnight Sky'],
            ['toast', '02 · Champagne & Lantern'],
            ['memories', '03 · Year Recap'],
            ['wheel', `04 · ${data.targetYear} Blessings`],
            ['letter', '05 · New Year Letter'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setChapter(key)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              chapter === key
                ? 'bg-gradient-to-r from-[#D8B467] to-[#ED185F] text-white shadow-lg'
                : 'text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Chapter 1: Interactive Tap-Anywhere Fireworks Sky + Live Countdown */}
      {chapter === 'fireworks' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-3xl border border-[#D8B467]/45 bg-[#120E24]/90 p-6 sm:p-9 text-center text-white shadow-2xl backdrop-blur-xl"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-[#F2DFB1]/35 bg-[#F2DFB1]/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
            <CalendarClock className="h-3.5 w-3.5" />
            Happy New Year {data.targetYear}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
            {data.midnightHeadline || `Welcome ${data.targetYear}, ${gift.recipientName || 'Friend'}!`}
          </h2>
          <p className="font-handwriting text-2xl text-[#FF8FAB]">
            Specially crafted for {gift.recipientName || 'you'} by {gift.senderName || 'someone who cares'}
          </p>

          {/* Live Countdown Strip */}
          {countdown.isFuture ? (
            <div className="mx-auto grid max-w-md grid-cols-4 gap-2.5">
              {[
                ['Days', countdown.totalDays],
                ['Hours', countdown.hours],
                ['Mins', countdown.minutes],
                ['Secs', countdown.seconds],
              ].map(([lbl, val]) => (
                <div key={String(lbl)} className="rounded-2xl border border-[#D8B467]/35 bg-white/5 p-3">
                  <p className="font-display text-3xl font-bold text-[#F2DFB1]">{val}</p>
                  <p className="text-[10px] uppercase tracking-wider text-white/70">{lbl}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto w-fit rounded-full border border-[#F2DFB1]/50 bg-gradient-to-r from-[#D8B467]/25 to-[#ED185F]/25 px-6 py-2 text-sm font-bold text-[#F2DFB1]">
              ✨ {data.targetYear} Has Arrived — Let&apos;s Light Up the Sky!
            </div>
          )}

          {/* Interactive Sky Canvas */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Tap anywhere in the night sky to launch fireworks"
            onPointerDown={handleLaunchFirework}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                confetti({ particleCount: 70, spread: 90, origin: { y: 0.45 } });
                setBursts((prev) => [
                  ...prev.slice(-14),
                  { id: Date.now(), xPct: 50, yPct: 38, color: BURST_COLORS[prev.length % BURST_COLORS.length] },
                ]);
              }
            }}
            className="relative h-64 w-full cursor-crosshair overflow-hidden rounded-2xl border border-[#D8B467]/40 bg-[radial-gradient(circle_at_50%_100%,#2A1748_0%,#0C0A1D_72%)] select-none"
          >
            {/* Glowing Stars in Sky */}
            {bursts.map((b) => (
              <motion.div
                key={b.id}
                initial={{ scale: 0.2, opacity: 1 }}
                animate={{ scale: 1.35, opacity: 0.9 }}
                transition={{ duration: 0.55 }}
                style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span
                  style={{ boxShadow: `0 0 26px 8px ${b.color}` }}
                  className="block h-3 w-3 rounded-full bg-white"
                />
              </motion.div>
            ))}

            {/* Skyline Silhouette */}
            <svg
              viewBox="0 0 600 90"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-[#060510]"
              aria-hidden="true"
            >
              <path
                d="M0,90 L0,52 L35,52 L35,28 L68,28 L68,58 L95,58 L95,20 L132,20 L132,48 L175,48 L175,14 L212,14 L212,60 L255,60 L255,30 L292,30 L292,50 L335,50 L335,18 L372,18 L372,56 L420,56 L420,25 L468,25 L468,54 L515,54 L515,22 L558,22 L558,48 L600,48 L600,90 Z"
                fill="currentColor"
              />
            </svg>

            <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center px-4">
              <Stars className="h-8 w-8 text-[#F2DFB1]" />
              <p className="mt-2 text-sm font-bold text-white">
                Tap Anywhere in the Sky to Launch Fireworks! ({bursts.length} launched)
              </p>
              <p className="mt-1 text-xs text-white/70">Every tap bursts gold &amp; rose fireworks over {data.targetYear}.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setChapter('toast')}
            className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white"
          >
            <Sparkles className="h-4 w-4" />
            Continue to Midnight Toast &amp; Lantern →
          </button>
        </motion.div>
      )}

      {/* Chapter 2: Interactive 3D Champagne Toast + Sky Lantern */}
      {chapter === 'toast' && (
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl"
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F2DFB1]">Midnight Celebration</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
              {clinked ? `Cheers to ${data.targetYear}!` : 'Raise a Glass Together'}
            </h2>

            {/* Two Leaning Flutes Animation */}
            <div className="my-8 flex items-center justify-center gap-4">
              <motion.div
                animate={clinked ? { x: 14, rotate: 18 } : { x: 0, rotate: -6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                className="flex h-24 w-20 items-center justify-center rounded-2xl border border-[#F2DFB1]/45 bg-[#F2DFB1]/15 shadow-lg"
              >
                <GlassWater className="h-12 w-12 text-[#F2DFB1]" />
              </motion.div>

              {clinked && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0.5, 1.4, 1], opacity: 1 }}
                  className="text-2xl font-bold text-[#F2DFB1]"
                >
                  ✨
                </motion.div>
              )}

              <motion.div
                animate={clinked ? { x: -14, rotate: -18 } : { x: 0, rotate: 6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                className="flex h-24 w-20 items-center justify-center rounded-2xl border border-[#FF8FAB]/45 bg-[#ED185F]/15 shadow-lg"
              >
                <GlassWater className="h-12 w-12 text-[#FF8FAB]" />
              </motion.div>
            </div>

            {!clinked ? (
              <button
                type="button"
                onClick={handleToastClink}
                className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
              >
                Tap to Clink Glasses &amp; Say Cheers! 🥂
              </button>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <p className="mx-auto max-w-md font-handwriting text-3xl text-[#F2DFB1]">
                  “{data.toastMessage}”
                </p>
                <button
                  type="button"
                  onClick={() => setChapter('memories')}
                  className="fm-cta-pink rounded-full px-8 py-3 text-sm font-bold text-white"
                >
                  Next: Year in Review &amp; Photos →
                </button>
              </motion.div>
            )}
          </motion.div>

          <SkyLanternStage recipientName={gift.recipientName} senderName={gift.senderName} />
        </div>
      )}

      {/* Chapter 3: Year-in-Review Highlights & Photos */}
      {chapter === 'memories' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-white backdrop-blur-xl shadow-2xl"
        >
          <div className="text-center">
            <Trophy className="mx-auto h-8 w-8 text-[#F2DFB1]" />
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">Best Moments Worth Carrying Forward</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.memoriesOfYear.filter(Boolean).map((mem, idx) => (
              <Tilt3DCard key={idx} maxTilt={8}>
                <div className="h-full rounded-2xl border border-[#F2DFB1]/30 bg-white/10 p-5 text-center">
                  <span className="inline-block rounded-full bg-[#F2DFB1]/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                    Highlight #{idx + 1}
                  </span>
                  <p className="mt-3 font-handwriting text-2xl leading-snug text-white">{mem}</p>
                </div>
              </Tilt3DCard>
            ))}
          </div>

          {gift.photos.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {gift.photos.map((p, idx) => (
                <Tilt3DCard key={p.id} maxTilt={8}>
                  <figure
                    className={`relative rounded-xl bg-white p-3 pb-4 text-[#181728] shadow-2xl ${
                      idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="fm-washi-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm"
                    />
                    <img src={p.url} alt={p.caption || 'Year highlight'} className="h-60 w-full rounded-lg object-cover" />
                    {p.caption && <figcaption className="mt-2 text-center font-handwriting text-2xl">{p.caption}</figcaption>}
                  </figure>
                </Tilt3DCard>
              ))}
            </div>
          )}

          <div className="text-center">
            <button
              type="button"
              onClick={() => setChapter('wheel')}
              className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
            >
              Spin the {data.targetYear} Blessing Wheel →
            </button>
          </div>
        </motion.div>
      )}

      {/* Chapter 4: Interactive 2027 Fortune Wheel + Wishes */}
      {chapter === 'wheel' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl"
        >
          <Wand2 className="mx-auto h-8 w-8 text-[#F2DFB1]" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Spin for Your {data.targetYear} Blessings
          </h2>
          <p className="mx-auto max-w-md text-sm text-white/75">
            Tap the golden wheel to reveal personalized wishes &amp; promises for the new year!
          </p>

          <div className="mx-auto flex flex-col items-center">
            <motion.button
              type="button"
              onClick={handleSpinFortune}
              animate={{ rotate: wheelRotation }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Spin the New Year Blessing Wheel"
              className="relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-[#F2DFB1] bg-[conic-gradient(#ED185F_0deg_90deg,#5B3E96_90deg_180deg,#D8B467_180deg_270deg,#1E2749_270deg_360deg)] shadow-[0_0_40px_rgba(242,223,177,0.4)] hover:scale-105"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F2DFB1] bg-[#151424] text-xs font-bold text-[#F2DFB1] shadow">
                <RotateCw className="h-5 w-5" />
              </span>
            </motion.button>

            <button
              type="button"
              onClick={handleSpinFortune}
              className="mt-5 rounded-full border border-[#F2DFB1]/50 bg-[#F2DFB1]/15 px-6 py-2 text-xs font-bold text-[#F2DFB1] hover:bg-[#F2DFB1] hover:text-[#151424]"
            >
              {spinCount === 0 ? `Spin for First ${data.targetYear} Blessing ✨` : 'Spin Again ✨'}
            </button>
          </div>

          {revealedWishes.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {revealedWishes.map((wi) => (
                <motion.div
                  key={wi}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl border border-[#F2DFB1]/45 bg-[#FFFDF9] p-4 text-[#181728] shadow"
                >
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#ED185F]">
                    Unlocked {data.targetYear} Blessing
                  </p>
                  <p className="mt-1 font-handwriting text-2xl">{data.fortuneWishes[wi]}</p>
                </motion.div>
              ))}
            </div>
          )}

          {/* Resolutions */}
          <div className="mx-auto max-w-xl space-y-2 rounded-2xl border border-white/15 bg-white/5 p-5 text-left">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F2DFB1]">
              <Flame className="h-3.5 w-3.5" /> 3 Golden Wishes for Us in {data.targetYear}
            </p>
            {data.resolutions.filter(Boolean).map((res, i) => (
              <p key={i} className="font-handwriting text-xl text-white/90">
                ✦ {res}
              </p>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setChapter('letter')}
            className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
          >
            Final Stage: Read Your {data.targetYear} Letter →
          </button>
        </motion.div>
      )}

      {/* Chapter 5: Wax-Sealed New Year Blessing Letter */}
      {chapter === 'letter' && (
        <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl">
          <Sparkles className="mx-auto h-7 w-7 text-[#F2DFB1]" />
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
            One Note Before {data.targetYear} Begins
          </h2>
          <div className="mt-6">
            <WaxSealedLetter
              recipientName={gift.recipientName}
              senderName={gift.senderName}
              letter={gift.letter || `Happy New Year ${data.targetYear}! May every chapter ahead glow with joy.`}
              handwriting={gift.theme.handwritingFont}
              extraQuote={data.toastMessage}
              sealLabel={`Tap wax seal to read your ${data.targetYear} note`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
