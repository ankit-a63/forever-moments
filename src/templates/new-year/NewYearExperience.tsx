import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CalendarClock,
  CheckCircle2,
  Flame,
  GlassWater,
  Heart,
  RotateCw,
  Sparkles,
  Stars,
  Trophy,
  Wand2,
} from 'lucide-react';
import type { GiftPayload, NewYearRelation } from '@/types/gift';
import { computeElapsedSince } from '@/utils/dates';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { CupidArrowStage } from '@/templates/shared/CupidArrowStage';
import { DateWheelStage } from '@/templates/shared/DateWheelStage';
import { SkyLanternStage } from '@/templates/shared/SkyLanternStage';
import { VirtualHugButton } from '@/templates/shared/VirtualHugButton';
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

const BURST_COLORS: Record<NewYearRelation, string[]> = {
  partner: ['#ED185F', '#FF8FAB', '#F2DFB1', '#FFFFFF'],
  'best-friend': ['#A78BFA', '#F2DFB1', '#38BDF8', '#ED185F'],
  family: ['#FDE68A', '#F59E0B', '#FFFBEB', '#F2DFB1'],
  'someone-special': ['#F2DFB1', '#ED185F', '#38BDF8', '#A78BFA'],
};

export function NewYearExperience({ gift }: NewYearExperienceProps) {
  const data = gift.newYear ?? {
    recipientRelation: 'partner' as NewYearRelation,
    targetYear: '2027',
    midnightHeadline: 'Every year gets sweeter because I enter it holding your hand ♥',
    arrowMessage: 'My very first 2027 wish is always you ♥',
    memoriesOfYear: [
      'Every late-night talk that turned ordinary evenings golden.',
      'Your smile that stayed my favorite sight all year.',
      'Growing closer through every season together.',
    ],
    resolutions: [
      'More sunset drives & spontaneous hugs in 2027',
      'Never going to sleep upset — always choosing us first',
      'Celebrating every small win hand-in-hand',
    ] as [string, string, string],
    toastMessage: 'Here is to 365 more days of loving you louder than yesterday ♥',
    fortuneWishes: [
      'Candlelight Roof Dinner & Long Drive',
      'Surprise Handwritten Notes Every Month',
      'Unbreakable Trust & Endless Warm Hugs',
      'Our Best Trip Together Yet in 2027',
    ],
  };

  const relation: NewYearRelation = data.recipientRelation ?? 'someone-special';
  const isPartner = relation === 'partner';
  const isFriend = relation === 'best-friend';
  const isFamily = relation === 'family';

  const [chapter, setChapter] = useState<'fireworks' | 'special' | 'memories' | 'wheel' | 'letter'>('fireworks');
  const [bursts, setBursts] = useState<BurstPoint[]>([]);
  const [clinked, setClinked] = useState(false);
  const [diyaLit, setDiyaLit] = useState(false);
  const [arrowHitDone, setArrowHitDone] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [revealedWishes, setRevealedWishes] = useState<number[]>([]);
  const [checkedPromises, setCheckedPromises] = useState<Record<number, boolean>>({});
  const [promisesSealed, setPromisesSealed] = useState(false);

  const targetIso = `${data.targetYear || '2027'}-01-01T00:00:00`;
  const [countdown, setCountdown] = useState(() => computeElapsedSince(targetIso));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeElapsedSince(targetIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  const palette = BURST_COLORS[relation];

  function handleLaunchFirework(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / (rect.width || 1)) * 100));
    const yPct = Math.max(10, Math.min(82, ((e.clientY - rect.top) / (rect.height || 1)) * 100));
    const color = palette[bursts.length % palette.length];

    setBursts((prev) => [...prev.slice(-14), { id: Date.now() + Math.random(), xPct, yPct, color }]);

    confetti({
      particleCount: isPartner ? 65 : 55,
      spread: 85,
      startVelocity: 32,
      origin: {
        x: Math.max(0.05, Math.min(0.95, e.clientX / (window.innerWidth || 1))),
        y: Math.max(0.1, Math.min(0.85, e.clientY / (window.innerHeight || 1))),
      },
      colors: palette,
    });
  }

  function handleToastClink() {
    if (clinked) return;
    setClinked(true);
    confetti({ particleCount: 95, spread: 90, origin: { y: 0.52 }, colors: palette });
  }

  function handleLightDiya() {
    if (diyaLit) return;
    setDiyaLit(true);
    confetti({ particleCount: 90, spread: 85, origin: { y: 0.55 }, colors: ['#FDE68A', '#F59E0B', '#FFFFFF'] });
  }

  function handleSpinFortune() {
    const pool = data.fortuneWishes.length > 0 ? data.fortuneWishes : ['Endless Joy Ahead!'];
    const nextIdx = spinCount % pool.length;
    setWheelRotation((prev) => prev + 360 * 3 + 72 + nextIdx * 45);
    setSpinCount((c) => c + 1);
    window.setTimeout(() => {
      setRevealedWishes((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
      confetti({ particleCount: 65, spread: 75, origin: { y: 0.58 }, colors: palette });
    }, 650);
  }

  const allPromisesChecked = data.resolutions.every((_, i) => Boolean(checkedPromises[i]));

  const chapterTabs = isPartner
    ? ([
        ['fireworks', '01 · Love Sky'],
        ['special', '02 · First 2027 Arrow'],
        ['memories', '03 · Our Moments'],
        ['wheel', `04 · 2027 Dates & Promises`],
        ['letter', '05 · Sealed Love Note'],
      ] as const)
    : isFriend
      ? ([
          ['fireworks', '01 · Midnight Sky'],
          ['special', '02 · Yaari Toast & Lantern'],
          ['memories', '03 · Chaos Archive'],
          ['wheel', `04 · ${data.targetYear} Dares Wheel`],
          ['letter', '05 · Sealed Note'],
        ] as const)
      : isFamily
        ? ([
            ['fireworks', '01 · New Year Sky'],
            ['special', '02 · Blessing Diya & Lantern'],
            ['memories', '03 · Family Moments'],
            ['wheel', `04 · ${data.targetYear} Blessings`],
            ['letter', '05 · Gratitude Letter'],
          ] as const)
        : ([
            ['fireworks', '01 · Midnight Sky'],
            ['special', '02 · Champagne & Lantern'],
            ['memories', '03 · Year Recap'],
            ['wheel', `04 · ${data.targetYear} Blessings`],
            ['letter', '05 · New Year Letter'],
          ] as const);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Bespoke Relation-Aware Chapter Dock */}
      <div className="mx-auto mb-8 flex max-w-3xl flex-wrap justify-center gap-1.5 rounded-2xl border border-[#F2DFB1]/25 bg-white/5 p-2 backdrop-blur-md">
        {chapterTabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setChapter(key)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              chapter === key
                ? isPartner
                  ? 'bg-gradient-to-r from-[#ED185F] to-[#FF5874] text-white shadow-lg'
                  : 'bg-gradient-to-r from-[#D8B467] to-[#ED185F] text-white shadow-lg'
                : 'text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stage 1: Midnight Fireworks / Love Sky */}
      {chapter === 'fireworks' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className={`space-y-6 rounded-3xl border p-6 sm:p-9 text-center text-white shadow-2xl backdrop-blur-xl ${
            isPartner
              ? 'border-[#FF8FAB]/45 bg-[radial-gradient(circle_at_50%_15%,rgba(237,24,95,0.28),rgba(20,10,24,0.94)_72%)]'
              : 'border-[#D8B467]/45 bg-[#120E24]/90'
          }`}
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-[#F2DFB1]/35 bg-[#F2DFB1]/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
            {isPartner ? <Heart className="h-3.5 w-3.5 fill-[#ED185F] text-[#ED185F]" /> : <CalendarClock className="h-3.5 w-3.5" />}
            {isPartner ? `Our Love Story · ${data.targetYear}` : `Happy New Year ${data.targetYear}`}
          </p>

          <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
            {data.midnightHeadline || `Happy New Year ${data.targetYear}, ${gift.recipientName || 'Special One'}!`}
          </h2>
          <p className="font-handwriting text-2xl text-[#FF8FAB]">
            {isPartner
              ? `Crafted with all my heart for ${gift.recipientName || 'you'}, ${gift.senderName ? `from ${gift.senderName} ♥` : 'my forever'}`
              : `Specially crafted for ${gift.recipientName || 'you'} by ${gift.senderName || 'someone who cares'}`}
          </p>

          {countdown.isFuture ? (
            <div className="mx-auto grid max-w-md grid-cols-4 gap-2.5">
              {[
                ['Days', countdown.totalDays],
                ['Hours', countdown.hours],
                ['Mins', countdown.minutes],
                ['Secs', countdown.seconds],
              ].map(([lbl, val]) => (
                <div key={String(lbl)} className="rounded-2xl border border-[#F2DFB1]/30 bg-white/10 p-3">
                  <p className="font-display text-3xl font-bold text-[#F2DFB1]">{val}</p>
                  <p className="text-[10px] uppercase tracking-wider text-white/70">{lbl}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto w-fit rounded-full border border-[#F2DFB1]/50 bg-gradient-to-r from-[#ED185F]/35 to-[#D8B467]/30 px-6 py-2 text-sm font-bold text-[#F2DFB1]">
              {isPartner
                ? `♥ Entering ${data.targetYear} Together — My Favorite Forever ♥`
                : `✨ ${data.targetYear} Has Arrived — Light Up the Sky!`}
            </div>
          )}

          {/* Tap-Anywhere Fireworks Sky */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Tap anywhere in the night sky to launch fireworks"
            onPointerDown={handleLaunchFirework}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                confetti({ particleCount: 70, spread: 90, origin: { y: 0.45 }, colors: palette });
                setBursts((prev) => [
                  ...prev.slice(-14),
                  { id: Date.now(), xPct: 50, yPct: 38, color: palette[prev.length % palette.length] },
                ]);
              }
            }}
            className={`relative h-64 w-full cursor-crosshair overflow-hidden rounded-2xl border select-none ${
              isPartner
                ? 'border-[#FF8FAB]/45 bg-[radial-gradient(circle_at_50%_100%,#450A2B_0%,#12081B_72%)]'
                : 'border-[#D8B467]/40 bg-[radial-gradient(circle_at_50%_100%,#2A1748_0%,#0C0A1D_72%)]'
            }`}
          >
            {bursts.map((b) => (
              <motion.div
                key={b.id}
                initial={{ scale: 0.2, opacity: 1 }}
                animate={{ scale: 1.45, opacity: 0.9 }}
                transition={{ duration: 0.55 }}
                style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              >
                {isPartner ? (
                  <Heart
                    style={{ color: b.color, fill: b.color, filter: `drop-shadow(0 0 12px ${b.color})` }}
                    className="h-5 w-5"
                  />
                ) : (
                  <span
                    style={{ boxShadow: `0 0 26px 8px ${b.color}` }}
                    className="block h-3 w-3 rounded-full bg-white"
                  />
                )}
              </motion.div>
            ))}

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
              {isPartner ? (
                <Heart className="h-8 w-8 fill-[#ED185F] text-[#FF8FAB]" />
              ) : (
                <Stars className="h-8 w-8 text-[#F2DFB1]" />
              )}
              <p className="mt-2 text-sm font-bold text-white">
                {isPartner
                  ? `Tap Sky to Light Up Love Hearts for 2027! (${bursts.length} lit ♥)`
                  : `Tap Anywhere in the Sky to Launch Fireworks! (${bursts.length} launched)`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setChapter('special')}
            className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white"
          >
            <Sparkles className="h-4 w-4" />
            {isPartner
              ? 'Next: Shoot Our First 2027 Heart Arrow ♥ →'
              : isFamily
                ? 'Next: Light the Family Blessing Diya →'
                : 'Next: Midnight Toast & Sky Lantern →'}
          </button>
        </motion.div>
      )}

      {/* Stage 2: TOTALLY DIFFERENT INTERACTION PER RELATION */}
      {chapter === 'special' && (
        <div className="space-y-6">
          {isPartner ? (
            <>
              <CupidArrowStage
                recipientName={gift.recipientName || 'My Love'}
                headline={`Our First ${data.targetYear} Heart Arrow`}
                subtext="Pull back or click the arrow to shoot my very first 2027 wish straight into your heart."
                arrowHitMessage={data.arrowMessage || 'My very first 2027 wish is always you ♥'}
                buttonLabel="Shoot First 2027 Heart Arrow ♥"
                onHit={() => setArrowHitDone(true)}
              />
              {arrowHitDone && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <VirtualHugButton senderName={gift.senderName} />
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setChapter('memories')}
                      className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
                    >
                      Next: Our Favorite Love Chapters →
                    </button>
                  </div>
                </motion.div>
              )}
            </>
          ) : isFamily ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl"
              >
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F2DFB1]">
                  Family Blessing Ceremony
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
                  {diyaLit ? `2027 Warmth & Blessings Lit for You!` : `Light the Golden Family Diya for ${data.targetYear}`}
                </h2>
                <div className="my-8 flex flex-col items-center">
                  <motion.button
                    type="button"
                    onClick={handleLightDiya}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-[#F2DFB1] bg-[#36240E]/90 shadow-[0_0_45px_rgba(245,158,11,0.5)]"
                  >
                    <Flame className={`h-12 w-12 ${diyaLit ? 'text-amber-300' : 'text-white/40'}`} />
                    <span className="mt-1 text-[10px] font-bold uppercase text-[#F2DFB1]">
                      {diyaLit ? 'Lit ✨' : 'Tap to Light'}
                    </span>
                  </motion.button>
                </div>
                {diyaLit && (
                  <div className="space-y-4">
                    <p className="mx-auto max-w-md font-handwriting text-3xl text-[#F2DFB1]">
                      “{data.toastMessage}”
                    </p>
                    <button
                      type="button"
                      onClick={() => setChapter('memories')}
                      className="fm-cta-pink rounded-full px-8 py-3 text-sm font-bold text-white"
                    >
                      Next: Family Moments &amp; Photos →
                    </button>
                  </div>
                )}
              </motion.div>
              <SkyLanternStage recipientName={gift.recipientName} senderName={gift.senderName} />
            </>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl"
              >
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#F2DFB1]">
                  {isFriend ? 'Best Friends Celebration' : 'Midnight Celebration'}
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
                  {clinked ? `Cheers to ${data.targetYear}!` : 'Raise a Glass Together'}
                </h2>
                <div className="my-8 flex items-center justify-center gap-4">
                  <motion.div
                    animate={clinked ? { x: 14, rotate: 18 } : { x: 0, rotate: -6 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    className="flex h-24 w-20 items-center justify-center rounded-2xl border border-[#F2DFB1]/45 bg-[#F2DFB1]/15 shadow-lg"
                  >
                    <GlassWater className="h-12 w-12 text-[#F2DFB1]" />
                  </motion.div>
                  {clinked && <span className="text-2xl font-bold text-[#F2DFB1]">✨</span>}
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
                  <div className="space-y-4">
                    <p className="mx-auto max-w-md font-handwriting text-3xl text-[#F2DFB1]">
                      “{data.toastMessage}”
                    </p>
                    <button
                      type="button"
                      onClick={() => setChapter('memories')}
                      className="fm-cta-pink rounded-full px-8 py-3 text-sm font-bold text-white"
                    >
                      Next: Year Recap &amp; Photos →
                    </button>
                  </div>
                )}
              </motion.div>
              <SkyLanternStage recipientName={gift.recipientName} senderName={gift.senderName} />
            </>
          )}
        </div>
      )}

      {/* Stage 3: Year Recap Polaroids */}
      {chapter === 'memories' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-white backdrop-blur-xl shadow-2xl"
        >
          <div className="text-center">
            {isPartner ? (
              <Heart className="mx-auto h-8 w-8 fill-[#ED185F] text-[#FF8FAB]" />
            ) : (
              <Trophy className="mx-auto h-8 w-8 text-[#F2DFB1]" />
            )}
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
              {isPartner
                ? 'My Favorite Moments Loving You This Year'
                : isFriend
                  ? 'Certified Chaos Archive'
                  : 'Best Moments Worth Carrying Forward'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.memoriesOfYear.filter(Boolean).map((mem, idx) => (
              <Tilt3DCard key={idx} maxTilt={8}>
                <div
                  className={`h-full rounded-2xl border p-5 text-center ${
                    isPartner ? 'border-[#FF8FAB]/35 bg-[#ED185F]/15' : 'border-[#F2DFB1]/30 bg-white/10'
                  }`}
                >
                  <span className="inline-block rounded-full bg-[#F2DFB1]/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                    {isPartner ? `Memory ♥ #${idx + 1}` : `Highlight #${idx + 1}`}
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
              {isPartner
                ? `Next: Our ${data.targetYear} Date Wheel & Love Promises ♥ →`
                : `Spin the ${data.targetYear} Blessing Wheel →`}
            </button>
          </div>
        </motion.div>
      )}

      {/* Stage 4: Partner gets Date-Night Wheel + Sealed Love Promises Contract; Others get Fortune Wheel */}
      {chapter === 'wheel' && (
        <div className="space-y-6">
          {isPartner ? (
            <>
              <DateWheelStage recipientName={gift.recipientName} />

              <div className="relative rounded-3xl border-2 border-dashed border-[#D8B467]/60 bg-[#FFFDF9] p-7 sm:p-10 text-[#181728] shadow-2xl">
                <h2 className="text-center font-display text-3xl font-bold">
                  Our {data.targetYear} Love Promises Contract
                </h2>
                <p className="mt-1 text-center text-sm text-[#5E535D]">
                  Tap all 3 promises below to lock them forever into {data.targetYear}.
                </p>

                <div className="mt-6 space-y-3">
                  {data.resolutions.filter(Boolean).map((promise, idx) => {
                    const checked = Boolean(checkedPromises[idx]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCheckedPromises((p) => ({ ...p, [idx]: !p[idx] }))}
                        className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${
                          checked
                            ? 'border-emerald-400 bg-emerald-50/70'
                            : 'border-[#181728]/10 bg-white hover:border-[#ED185F]'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-5 w-5 shrink-0 ${checked ? 'text-emerald-600' : 'text-[#5E535D]/40'}`}
                        />
                        <span className="font-handwriting text-2xl">{promise}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 text-center">
                  <button
                    type="button"
                    disabled={!allPromisesChecked || promisesSealed}
                    onClick={() => {
                      setPromisesSealed(true);
                      confetti({ particleCount: 110, spread: 85, colors: palette });
                    }}
                    className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white disabled:opacity-40"
                  >
                    <Heart className="h-4 w-4 fill-white" />
                    {promisesSealed ? `Locked for All of ${data.targetYear}! ♥` : 'Seal Our 2027 Promises'}
                  </button>
                </div>

                {promisesSealed && (
                  <motion.div
                    initial={{ scale: 1.6, opacity: 0, rotate: -14 }}
                    animate={{ scale: 1, opacity: 1, rotate: -8 }}
                    className="mx-auto mt-6 w-fit rounded-xl border-4 border-[#ED185F] px-6 py-2 text-center font-display text-2xl font-extrabold uppercase tracking-widest text-[#ED185F]"
                  >
                    FOREVER IN {data.targetYear}
                  </motion.div>
                )}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setChapter('letter')}
                  className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
                >
                  Final Stage: Open Your Wax-Sealed Love Note ♥ →
                </button>
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl"
            >
              <Wand2 className="mx-auto h-8 w-8 text-[#F2DFB1]" />
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Spin for Your {data.targetYear} Blessings
              </h2>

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

              <div className="mx-auto max-w-xl space-y-2 rounded-2xl border border-white/15 bg-white/5 p-5 text-left">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F2DFB1]">
                  <Flame className="h-3.5 w-3.5" /> 3 Golden Wishes for {data.targetYear}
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
        </div>
      )}

      {/* Stage 5: Wax-Sealed New Year Blessing / Love Letter */}
      {chapter === 'letter' && (
        <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl">
          {isPartner ? (
            <Heart className="mx-auto h-7 w-7 fill-[#ED185F] text-[#FF8FAB]" />
          ) : (
            <Sparkles className="mx-auto h-7 w-7 text-[#F2DFB1]" />
          )}
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
            {isPartner
              ? `My Forever Love Note for ${data.targetYear}`
              : `One Note Before ${data.targetYear} Begins`}
          </h2>
          <div className="mt-6">
            <WaxSealedLetter
              recipientName={gift.recipientName}
              senderName={gift.senderName}
              letter={
                gift.letter ||
                (isPartner
                  ? `Happy New Year ${data.targetYear}, my love! Every single day in ${data.targetYear}, I only want to hold your hand a little tighter and love you even deeper.`
                  : `Happy New Year ${data.targetYear}! May every chapter ahead glow with joy.`)
              }
              handwriting={gift.theme.handwritingFont}
              enableSpeech={isPartner}
              extraQuote={data.toastMessage}
              sealLabel={
                isPartner
                  ? `Tap wax seal to unlock my ${data.targetYear} love letter ♥`
                  : `Tap wax seal to read your ${data.targetYear} note`
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
