import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CalendarClock,
  ChevronRight,
  Fingerprint,
  Flame,
  GlassWater,
  Heart,
  Lock,
  Music2,
  Play,
  RotateCw,
  Sparkles,
  Stars,
  Ticket,
  Wand2,
  X,
} from 'lucide-react';
import type { GiftPayload, NewYearRelation } from '@/types/gift';
import { computeElapsedSince } from '@/utils/dates';
import { audioEngine } from '@/music/audioEngine';
import { MUSIC_CATALOG } from '@/music/catalog';
import { ScratchRevealCard } from '@/templates/shared/ScratchRevealCard';
import { SkyLanternStage } from '@/templates/shared/SkyLanternStage';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';
import { CoupleJhulaScene } from './CoupleJhulaScene';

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

const PLAYFUL_DODGE_QUIPS = [
  'Nice try 😉 ye button 2027 mein nahi chalega!',
  'Pakda nahi paoge! Seedha YES dabao ✨',
  'Error 404: No option disabled for us ♥',
  'Bhaag gaya! Sirf ek hi sahi jawab hai 💫',
];

const PARTNER_HINDI_YT_SONGS = [
  { id: 'Umqb9KENgmk', title: 'Tum Hi Ho', artist: 'Arijit Singh · Aashiqui 2' },
  { id: 'BddP6PYo2gs', title: 'Kesariya (Romantic)', artist: 'Arijit Singh · Brahmāstra' },
] as const;

const PARTNER_LOVE_COUPONS = [
  { title: 'Midnight Long Drive & Chai', note: 'Redeem anytime in 2027 — no excuses ♥' },
  { title: 'Unlimited Tight Hugs Pass', note: 'Valid 24x7 whenever you miss me 💞' },
  { title: 'Surprise Candlelight Date', note: 'Planned completely by me for us ✨' },
] as const;

export function NewYearExperience({ gift }: NewYearExperienceProps) {
  const reduceMotion = useReducedMotion();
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

  const relation: NewYearRelation = data.recipientRelation ?? 'partner';
  const isPartner = relation === 'partner';
  const isFriend = relation === 'best-friend';
  const isFamily = relation === 'family';

  const [chapter, setChapter] = useState<'portal' | 'wrapped' | 'game' | 'memories' | 'capsule'>('portal');

  // Biometric Heartbeat Hold Scanner state (Chapter 1 for Partner)
  const [holdPct, setHoldPct] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [heartbeatUnlocked, setHeartbeatUnlocked] = useState(false);
  const holdStartRef = useRef<number>(0);

  // Midnight Fireworks Canvas
  const [bursts, setBursts] = useState<BurstPoint[]>([]);
  const [diyaLit, setDiyaLit] = useState(false);
  const [clinked, setClinked] = useState(false);

  // Spotify Wrapped Story Slide state (Chapter 2)
  const [wrappedSlide, setWrappedSlide] = useState(0);

  // Playful Dodging NO Game + Love Coupons state (Chapter 3)
  const [dodgeOffset, setDodgeOffset] = useState({ x: 0, y: 0 });
  const [dodgeCount, setDodgeCount] = useState(0);
  const [yesAccepted, setYesAccepted] = useState(false);
  const [claimedCoupons, setClaimedCoupons] = useState<Record<number, boolean>>({});

  // Partner Hindi Song Jukebox state (Chapter 1)
  const [activeYtSongId, setActiveYtSongId] = useState<string | null>(null);
  const [activeLocalSongId, setActiveLocalSongId] = useState<string | null>(null);

  // 3D Flippable Polaroid state (Chapter 4)
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  // Blessing Wheel state (for someone-special / family)
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [revealedWishes, setRevealedWishes] = useState<number[]>([]);

  const targetIso = `${data.targetYear || '2027'}-01-01T00:00:00`;
  const [countdown, setCountdown] = useState(() => computeElapsedSince(targetIso));

  const palette = BURST_COLORS[relation];

  function fireConfetti(options: confetti.Options) {
    try {
      confetti(options);
    } catch {
      // Ignore if canvas-confetti is unavailable in headless/restricted contexts
    }
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeElapsedSince(targetIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  useEffect(() => {
    if (!isHolding || heartbeatUnlocked) return;
    const id = window.setInterval(() => {
      setHoldPct((prev) => Math.min(100, prev + 6));
    }, 45);
    return () => window.clearInterval(id);
  }, [isHolding, heartbeatUnlocked]);

  useEffect(() => {
    if (holdPct >= 100 && !heartbeatUnlocked) {
      setIsHolding(false);
      setHeartbeatUnlocked(true);
      fireConfetti({ particleCount: 120, spread: 95, origin: { y: 0.5 }, colors: palette });
    }
  }, [holdPct, heartbeatUnlocked, palette]);

  function startHeartbeatHold(e: React.PointerEvent<HTMLButtonElement>) {
    if (heartbeatUnlocked) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic pointer events
    }
    holdStartRef.current = Date.now();
    setIsHolding(true);
    setHoldPct((prev) => Math.min(100, prev + 16));
  }

  function stopHeartbeatHold(e?: React.PointerEvent<HTMLButtonElement>) {
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture?.(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    setIsHolding(false);
    // Keep accumulated progress on quick taps or pauses so 3-4 taps OR a smooth hold both reach 100%
    if (!heartbeatUnlocked && Date.now() - holdStartRef.current < 260) {
      setHoldPct((prev) => Math.min(100, prev + 22));
    }
  }

  function handleQuickUnlockHeartbeat() {
    if (heartbeatUnlocked) return;
    setIsHolding(false);
    setHoldPct(100);
  }

  function handleLaunchFirework(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / (rect.width || 1)) * 100));
    const yPct = Math.max(12, Math.min(82, ((e.clientY - rect.top) / (rect.height || 1)) * 100));
    const color = palette[bursts.length % palette.length];

    setBursts((prev) => [...prev.slice(-14), { id: Date.now() + Math.random(), xPct, yPct, color }]);

    fireConfetti({
      particleCount: 65,
      spread: 85,
      startVelocity: 32,
      origin: {
        x: Math.max(0.05, Math.min(0.95, e.clientX / (window.innerWidth || 1))),
        y: Math.max(0.1, Math.min(0.85, e.clientY / (window.innerHeight || 1))),
      },
      colors: palette,
    });
  }

  function moveDodgeButton() {
    // Strictly bounded within its own lower mobile-safe zone so it NEVER overlaps YES or clips off-screen
    const nextX = (Math.random() > 0.5 ? 1 : -1) * (32 + Math.floor(Math.random() * 36));
    const nextY = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.floor(Math.random() * 14));
    setDodgeOffset({ x: nextX, y: nextY });
    setDodgeCount((c) => c + 1);
  }

  function handleSelectYtSong(videoId: string) {
    audioEngine.stop(true);
    setActiveLocalSongId(null);
    setActiveYtSongId((prev) => (prev === videoId ? null : videoId));
  }

  function handlePlayMohabbateinLocal() {
    setActiveYtSongId(null);
    const track = MUSIC_CATALOG.find((t) => t.id === 'hi-dil-ki-baat') ?? MUSIC_CATALOG[0];
    if (!track) return;
    if (activeLocalSongId === track.id) {
      audioEngine.stop(true);
      setActiveLocalSongId(null);
      return;
    }
    setActiveLocalSongId(track.id);
    void audioEngine.playTrack(track, { loop: true }).catch(() => {
      setActiveLocalSongId(null);
    });
  }

  function handleClaimCoupon(idx: number) {
    if (claimedCoupons[idx]) return;
    setClaimedCoupons((prev) => ({ ...prev, [idx]: true }));
    fireConfetti({ particleCount: 55, spread: 75, origin: { y: 0.6 }, colors: palette });
  }

  function handleAcceptYes() {
    setYesAccepted(true);
    fireConfetti({ particleCount: 130, spread: 100, origin: { y: 0.55 }, colors: palette });
  }

  function handleSpinFortune() {
    const pool = data.fortuneWishes.length > 0 ? data.fortuneWishes : ['Endless Joy Ahead!'];
    const nextIdx = spinCount % pool.length;
    setWheelRotation((prev) => prev + 360 * 3 + 72 + nextIdx * 45);
    setSpinCount((c) => c + 1);
    window.setTimeout(() => {
      setRevealedWishes((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
      fireConfetti({ particleCount: 65, spread: 75, origin: { y: 0.58 }, colors: palette });
    }, 650);
  }

  const wrappedSlides = isPartner
    ? [
        {
          eyebrow: '2026 LOVE WRAPPED · CHAPTER 01',
          bigStat: '365 Days',
          headline: `One Plot Twist Made Everything Better: You, ${gift.recipientName || 'My Love'}`,
          sub: data.memoriesOfYear[0] || 'Every quiet call & midnight smile stayed my favorite highlight.',
          bg: 'from-[#4A0B2B] via-[#2B0C30] to-[#140A1E]',
        },
        {
          eyebrow: '2026 LOVE WRAPPED · CHAPTER 02',
          bigStat: '∞ Moments',
          headline: 'Your Smile = My Favorite Safe Place',
          sub: data.memoriesOfYear[1] || 'Turning even the hardest days soft just by showing up.',
          bg: 'from-[#2A0E38] via-[#4D1135] to-[#160A1E]',
        },
        {
          eyebrow: 'TOP VIBE OF THE YEAR',
          bigStat: '#1 Always',
          headline: data.toastMessage || `My Favorite Human Going Into ${data.targetYear}`,
          sub: data.memoriesOfYear[2] || 'Here is to choosing each other again in every chapter of 2027.',
          bg: 'from-[#3B170E] via-[#4E0D2D] to-[#150A1B]',
        },
      ]
    : [
        {
          eyebrow: isFriend ? '2026 CHAOS WRAPPED' : '2026 YEAR IN REVIEW',
          bigStat: '365 Days',
          headline: isFriend
            ? `Certified Unstoppable With ${gift.recipientName || 'You'}`
            : `Thank You For Making This Year Bright, ${gift.recipientName || 'Friend'}`,
          sub: data.memoriesOfYear[0] || 'Hours of laughter and stories worth keeping forever.',
          bg: 'from-[#1F1746] via-[#3A144D] to-[#110C22]',
        },
        {
          eyebrow: 'CORE MEMORY UNLOCKED',
          bigStat: '100% Real',
          headline: isFriend ? 'Zero Filter, Pure Loyalty' : 'Moments That Stayed Golden',
          sub: data.memoriesOfYear[1] || 'Always backing each other up when it counted.',
          bg: 'from-[#112A3E] via-[#23194D] to-[#0D1022]',
        },
        {
          eyebrow: `ENTERING ${data.targetYear}`,
          bigStat: 'Level Up',
          headline: data.toastMessage || `Next Chapter Starts Right Now!`,
          sub: data.memoriesOfYear[2] || 'Wishing you bigger wins, calm mornings & laughter.',
          bg: 'from-[#2E1F0F] via-[#3E1635] to-[#120D1D]',
        },
      ];

  const tabs = isPartner
    ? ([
        ['portal', '01 · Jhula & Heartbeat'],
        ['wrapped', '02 · Love Wrapped'],
        ['game', '03 · YES Game & Coupons ♥'],
        ['memories', '04 · Flip Polaroids & Scratch'],
        ['capsule', '05 · 2027 Love Capsule'],
      ] as const)
    : isFriend
      ? ([
          ['portal', '01 · Midnight Sky'],
          ['wrapped', '02 · Chaos Wrapped'],
          ['game', '03 · Trip Pact Game'],
          ['memories', '04 · Flip Polaroids & Scratch'],
          ['capsule', '05 · 2027 Yaari Capsule'],
        ] as const)
      : ([
          ['portal', isFamily ? '01 · Blessing Diya' : '01 · Midnight Sky'],
          ['wrapped', '02 · Year Wrapped'],
          ['game', isFamily ? '03 · Lantern & Blessings' : '03 · Toast & Wheel'],
          ['memories', '04 · Flip Polaroids & Scratch'],
          ['capsule', `05 · ${data.targetYear} Letter`],
        ] as const);

  const activeSlide = wrappedSlides[wrappedSlide] ?? wrappedSlides[0];

  return (
    <div className="mx-auto w-full max-w-4xl overflow-x-hidden px-3 py-6 pb-28 sm:px-6 sm:py-8">
      {/* Mobile-First Thumb-Friendly Navigation Dock */}
      <div className="mx-auto mb-6 grid max-w-3xl grid-cols-2 gap-2 rounded-2xl border border-[#F2DFB1]/25 bg-white/5 p-2 backdrop-blur-md sm:mb-8 sm:flex sm:flex-wrap sm:justify-center">
        {tabs.map(([key, label], idx) => (
          <button
            key={key}
            type="button"
            onClick={() => setChapter(key)}
            style={{ touchAction: 'manipulation' }}
            className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold leading-snug transition active:scale-[0.98] ${
              idx === tabs.length - 1 ? 'col-span-2 sm:col-span-1' : ''
            } ${
              chapter === key
                ? isPartner
                  ? 'bg-gradient-to-r from-[#ED185F] to-[#FF5874] text-white shadow-lg'
                  : 'bg-gradient-to-r from-[#D8B467] to-[#ED185F] text-white shadow-lg'
                : 'bg-white/5 text-white/80 hover:bg-white/10 hover:text-white sm:bg-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ===================================================================== */}
      {/* CHAPTER 1: COUPLE JHULA + HINDI SONGS + BIOMETRIC HEARTBEAT (PARTNER) */}
      {/* ===================================================================== */}
      {chapter === 'portal' && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className={`space-y-6 rounded-3xl border p-4 sm:p-8 text-center text-white shadow-2xl backdrop-blur-xl ${
            isPartner
              ? 'border-[#FF8FAB]/45 bg-[radial-gradient(circle_at_50%_18%,rgba(237,24,95,0.32),rgba(18,8,24,0.95)_74%)]'
              : 'border-[#D8B467]/45 bg-[#120E24]/90'
          }`}
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-[#F2DFB1]/35 bg-[#F2DFB1]/10 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2DFB1]">
            {isPartner ? <Heart className="h-3.5 w-3.5 fill-[#ED185F] text-[#ED185F]" /> : <CalendarClock className="h-3.5 w-3.5" />}
            {isPartner ? `Private 2027 Portal · ${gift.recipientName || 'My Love'}` : `Happy New Year ${data.targetYear}`}
          </p>

          <h2 className="font-display text-2xl sm:text-5xl font-bold leading-tight">
            {data.midnightHeadline}
          </h2>

          {isPartner && (
            <>
              {/* Animated Moonlit Couple Jhula Scene */}
              <CoupleJhulaScene
                recipientName={gift.recipientName}
                senderName={gift.senderName}
                targetYear={data.targetYear}
              />

              {/* Dedicated 2027 Partner Hindi Romantic Songs (YouTube + Mohabbatein Acoustic) */}
              <div className="mx-auto w-full max-w-xl rounded-3xl border border-[#F2DFB1]/35 bg-white/5 p-4 sm:p-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Music2 className="h-4 w-4 text-[#FF8FAB]" />
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F2DFB1]">
                      2027 Romantic Hindi Songs · For Us
                    </p>
                  </div>
                  {(activeYtSongId || activeLocalSongId) && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveYtSongId(null);
                        setActiveLocalSongId(null);
                        audioEngine.stop(true);
                      }}
                      style={{ touchAction: 'manipulation' }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-bold text-white hover:bg-[#ED185F]"
                    >
                      <X className="h-3 w-3" /> Stop Song
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {PARTNER_HINDI_YT_SONGS.map((song) => {
                    const selected = activeYtSongId === song.id;
                    return (
                      <button
                        key={song.id}
                        type="button"
                        onClick={() => handleSelectYtSong(song.id)}
                        style={{ touchAction: 'manipulation' }}
                        className={`flex min-h-[52px] items-center gap-2.5 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                          selected
                            ? 'border-[#ED185F] bg-[#ED185F]/25 ring-2 ring-[#FF8FAB]/40'
                            : 'border-white/15 bg-white/5 hover:border-[#F2DFB1]/50'
                        }`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ED185F] text-white">
                          <Play className="h-3.5 w-3.5 translate-x-0.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-white">{song.title}</span>
                          <span className="block truncate text-[10px] text-[#F2DFB1]/85">YouTube · {song.artist}</span>
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handlePlayMohabbateinLocal}
                    style={{ touchAction: 'manipulation' }}
                    className={`flex min-h-[52px] items-center gap-2.5 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                      activeLocalSongId === 'hi-dil-ki-baat'
                        ? 'border-[#F2DFB1] bg-[#D8B467]/25 ring-2 ring-[#F2DFB1]/40'
                        : 'border-white/15 bg-white/5 hover:border-[#F2DFB1]/50'
                    }`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D8B467] text-[#181728]">
                      <Music2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-white">Mohabbatein Violin</span>
                      <span className="block truncate text-[10px] text-[#F2DFB1]/85">Instant Romantic Dhun</span>
                    </span>
                  </button>
                </div>

                {activeYtSongId && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-[#F2DFB1]/40 bg-black/70 p-1.5">
                    <iframe
                      title="2027 Romantic Hindi Song Player"
                      src={`https://www.youtube-nocookie.com/embed/${activeYtSongId}?autoplay=1&rel=0`}
                      className="h-44 w-full rounded-xl border-0 sm:h-48"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      sandbox="allow-scripts allow-same-origin allow-popups"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {countdown.isFuture && (
            <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
              {[
                ['Days', countdown.totalDays],
                ['Hours', countdown.hours],
                ['Mins', countdown.minutes],
                ['Secs', countdown.seconds],
              ].map(([lbl, val]) => (
                <div key={String(lbl)} className="rounded-2xl border border-[#F2DFB1]/30 bg-white/10 p-2.5 sm:p-3">
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#F2DFB1]">{val}</p>
                  <p className="text-[10px] uppercase tracking-wider text-white/70">{lbl}</p>
                </div>
              ))}
            </div>
          )}

          {isPartner ? (
            <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-[#FF8FAB]/30 bg-white/5 p-6">
              {!heartbeatUnlocked ? (
                <>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2DFB1]">
                    Biometric Heartbeat Unlock
                  </p>
                  <p className="text-sm text-white/80">
                    Apna angutha / finger neeche Heart Scanner par{' '}
                    <strong className="text-[#F2DFB1]">hold</strong> (ya 3-4 baar tap) karke 100% sync karein ♥
                  </p>

                  <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
                    <svg viewBox="0 0 120 120" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
                      <circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,0.12)" strokeWidth="6" fill="none" />
                      <circle
                        cx="60"
                        cy="60"
                        r="52"
                        stroke="#ED185F"
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={327}
                        strokeDashoffset={327 - (327 * holdPct) / 100}
                      />
                    </svg>
                    <motion.button
                      type="button"
                      onPointerDown={startHeartbeatHold}
                      onPointerUp={stopHeartbeatHold}
                      onPointerLeave={stopHeartbeatHold}
                      onPointerCancel={stopHeartbeatHold}
                      onContextMenu={(e) => e.preventDefault()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleQuickUnlockHeartbeat();
                        }
                      }}
                      whileTap={{ scale: 0.94 }}
                      style={{
                        touchAction: 'none',
                        WebkitTouchCallout: 'none',
                        WebkitUserSelect: 'none',
                        userSelect: 'none',
                      }}
                      aria-label="Touch and hold to sync heartbeats for 2027"
                      className="relative z-10 flex h-24 w-24 cursor-pointer touch-none select-none flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#ED185F] to-[#9B1B4E] text-white shadow-[0_0_32px_rgba(237,24,95,0.7)]"
                    >
                      <Fingerprint className="h-9 w-9" />
                      <span className="mt-1 text-[10px] font-bold">{holdPct}%</span>
                    </motion.button>
                  </div>

                  {/* Animated ECG pulse bar */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#FF8FAB]">
                      <Heart className={`h-3.5 w-3.5 fill-[#ED185F] ${isHolding ? 'animate-ping' : ''}`} />
                      <span>
                        {holdPct > 0
                          ? `Syncing heartbeats for ${data.targetYear}... (${holdPct}%)`
                          : 'Hold or tap scanner to unlock'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickUnlockHeartbeat}
                      className="text-[11px] font-semibold text-[#F2DFB1]/80 underline underline-offset-4 hover:text-[#F2DFB1]"
                    >
                      1-Tap Quick Unlock ♥
                    </button>
                  </div>
                </>
              ) : (
                <motion.div initial={{ scale: 0.88, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4">
                  <Heart className="mx-auto h-12 w-12 fill-[#ED185F] text-[#FF8FAB] drop-shadow-[0_0_24px_rgba(237,24,95,0.9)]" />
                  <h3 className="font-display text-3xl font-bold text-[#F2DFB1]">Heartbeats Synced for {data.targetYear}! ♥</h3>
                  <p className="font-handwriting text-2xl text-white/90">
                    {gift.senderName ? `${gift.senderName}'s` : 'My'} heart beats for you into the new year.
                  </p>
                  <button
                    type="button"
                    onClick={() => setChapter('wrapped')}
                    className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white"
                  >
                    Open Our 2026 Love Wrapped →
                  </button>
                </motion.div>
              )}
            </div>
          ) : isFamily ? (
            <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-[#D8B467]/35 bg-white/5 p-6">
              <p className="text-sm text-white/80">Tap the golden diya below to welcome warmth &amp; blessings into {data.targetYear}.</p>
              <motion.button
                type="button"
                onClick={() => {
                  setDiyaLit(true);
                  fireConfetti({ particleCount: 90, spread: 85, colors: palette });
                }}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.94 }}
                className={`relative mx-auto flex h-28 w-28 cursor-pointer flex-col items-center justify-center rounded-full border-4 transition ${
                  diyaLit
                    ? 'border-[#FDE68A] bg-gradient-to-b from-[#6B3E11] to-[#36240E] shadow-[0_0_55px_rgba(251,191,36,0.85)]'
                    : 'border-[#F2DFB1] bg-[#36240E] shadow-[0_0_32px_rgba(245,158,11,0.4)]'
                }`}
              >
                <Flame className={`h-11 w-11 ${diyaLit ? 'animate-pulse text-amber-300' : 'text-white/45'}`} />
                <span className="mt-1 text-[10px] font-bold text-[#F2DFB1]">{diyaLit ? 'BLESSINGS LIT ✨' : 'TAP DIYA'}</span>
              </motion.button>
              {diyaLit && (
                <p className="font-handwriting text-2xl text-[#F2DFB1]">
                  Shubh {data.targetYear}! Ghar mein khushiyan aur shanti hamesha bani rahe ✨
                </p>
              )}
              <button
                type="button"
                onClick={() => setChapter('wrapped')}
                className="fm-cta-pink rounded-full px-8 py-3 text-sm font-bold text-white"
              >
                Continue to Year Wrapped →
              </button>
            </div>
          ) : (
            <>
              <div
                role="button"
                tabIndex={0}
                aria-label="Tap night sky to launch fireworks"
                onPointerDown={handleLaunchFirework}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setBursts((prev) => [
                      ...prev.slice(-14),
                      {
                        id: Date.now() + Math.random(),
                        xPct: 25 + Math.random() * 50,
                        yPct: 25 + Math.random() * 45,
                        color: palette[prev.length % palette.length],
                      },
                    ]);
                    fireConfetti({ particleCount: 70, spread: 90, colors: palette });
                  }
                }}
                className="relative h-64 w-full cursor-crosshair overflow-hidden rounded-2xl border border-[#D8B467]/40 bg-[radial-gradient(circle_at_50%_100%,#2A1748_0%,#0C0A1D_72%)] select-none"
              >
                {bursts.map((b) => (
                  <motion.div
                    key={b.id}
                    initial={{ scale: 0.25, opacity: 1 }}
                    animate={{ scale: 1.5, opacity: 0.92 }}
                    transition={{ duration: 0.55 }}
                    style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <span
                      style={{ boxShadow: `0 0 28px 10px ${b.color}` }}
                      className="block h-3.5 w-3.5 rounded-full bg-white"
                    />
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <span
                        key={deg}
                        style={{
                          transform: `rotate(${deg}deg) translateY(-18px)`,
                          backgroundColor: b.color,
                        }}
                        className="absolute left-1 top-1 h-3 w-1 rounded-full opacity-90"
                      />
                    ))}
                  </motion.div>
                ))}
                <div className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center px-4">
                  <Stars className="h-8 w-8 text-[#F2DFB1]" />
                  <p className="mt-2 text-sm font-bold text-white">
                    Tap Sky to Launch {data.targetYear} Fireworks! ({bursts.length} launched)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChapter('wrapped')}
                className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
              >
                Open Our 2026 Wrapped Stories →
              </button>
            </>
          )}
        </motion.div>
      )}

      {/* ===================================================================== */}
      {/* CHAPTER 2: SPOTIFY-WRAPPED STYLE INTERACTIVE STORIES DECK             */}
      {/* ===================================================================== */}
      {chapter === 'wrapped' && (
        <div className="mx-auto max-w-lg">
          <motion.div
            key={wrappedSlide}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className={`relative overflow-hidden rounded-[2rem] border border-[#F2DFB1]/40 bg-gradient-to-br ${activeSlide.bg} p-7 sm:p-9 text-white shadow-2xl`}
          >
            {/* Story Progress Bars (large mobile hit target) */}
            <div className="mb-6 grid grid-cols-3 gap-2">
              {wrappedSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Jump to story slide ${idx + 1}`}
                  onClick={() => setWrappedSlide(idx)}
                  style={{ touchAction: 'manipulation' }}
                  className="py-2.5"
                >
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
                    <div
                      className={`h-full rounded-full bg-[#F2DFB1] transition-all ${
                        idx <= wrappedSlide ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>
                </button>
              ))}
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#F2DFB1]">{activeSlide.eyebrow}</p>
            <p className="mt-4 font-display text-4xl sm:text-6xl font-extrabold text-[#FF8FAB]">{activeSlide.bigStat}</p>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold leading-snug text-white">{activeSlide.headline}</h2>
            <p className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-4 font-handwriting text-xl sm:text-2xl leading-relaxed text-[#FAF6F0]">
              “{activeSlide.sub}”
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={wrappedSlide === 0}
                onClick={() => setWrappedSlide((s) => Math.max(0, s - 1))}
                style={{ touchAction: 'manipulation' }}
                className="min-h-[44px] rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-35"
              >
                ← Prev Slide
              </button>

              {wrappedSlide < wrappedSlides.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setWrappedSlide((s) => s + 1)}
                  style={{ touchAction: 'manipulation' }}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#F2DFB1] px-6 py-2.5 text-xs font-bold text-[#181728] hover:bg-white"
                >
                  Next Story <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setChapter('game')}
                  style={{ touchAction: 'manipulation' }}
                  className="fm-cta-pink inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-bold text-white"
                >
                  {isPartner ? 'Next: Play Catch-the-YES ♥ →' : 'Next Stage →'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CHAPTER 3: DODGING 'NO' MINI-GAME (PARTNER / FRIEND) OR WHEEL/TOAST   */}
      {/* ===================================================================== */}
      {chapter === 'game' && (
        <div className="space-y-6">
          {isPartner || isFriend ? (
            <div className="relative overflow-hidden rounded-3xl border border-[#F2DFB1]/45 bg-[radial-gradient(circle_at_50%_20%,rgba(237,24,95,0.28),rgba(21,20,36,0.96)_72%)] p-5 sm:p-10 text-center text-white shadow-2xl">
              {!yesAccepted ? (
                <>
                  <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#F2DFB1]">
                    {isPartner ? 'Important 2027 Question ♥' : '2027 Friendship Pact'}
                  </p>
                  <h2 className="mt-3 font-display text-2xl sm:text-5xl font-bold leading-tight">
                    {isPartner
                      ? `Will you keep making me fall for you & stay mine all of ${data.targetYear}?`
                      : `Pakka 2027 mein hum woh pending trip cancel nahi karenge?`}
                  </h2>

                  {dodgeCount > 0 && (
                    <p className="mt-3 font-handwriting text-xl sm:text-2xl text-[#FF8FAB]">
                      {PLAYFUL_DODGE_QUIPS[(dodgeCount - 1) % PLAYFUL_DODGE_QUIPS.length]}
                    </p>
                  )}

                  {/* Separated Safe Zones so YES and dodging NO never overlap on mobile */}
                  <div className="mt-7 flex flex-col items-center gap-4">
                    <button
                      type="button"
                      onClick={handleAcceptYes}
                      style={{ touchAction: 'manipulation' }}
                      className="fm-cta-pink z-10 inline-flex min-h-[54px] w-full max-w-xs items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white shadow-xl transition active:scale-[0.98] hover:scale-105"
                    >
                      <Heart className="h-5 w-5 fill-white" />
                      {isPartner ? `YES, Forever in ${data.targetYear}! ♥` : 'PAKKA YES! 💯'}
                    </button>

                    <div className="relative flex h-28 w-full max-w-xs items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                      <motion.button
                        type="button"
                        animate={{ x: dodgeOffset.x, y: dodgeOffset.y }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        onMouseEnter={moveDodgeButton}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          moveDodgeButton();
                        }}
                        onClick={moveDodgeButton}
                        style={{ touchAction: 'manipulation' }}
                        className="min-h-[44px] rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white/85"
                      >
                        {isPartner ? 'Sochunga / No 😜' : 'Bahana Banauga 😜'}
                      </motion.button>
                    </div>
                  </div>
                </>
              ) : (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-5">
                  <Sparkles className="mx-auto h-12 w-12 text-[#F2DFB1]" />
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F2DFB1]">
                    {isPartner ? `Deal Sealed for ${data.targetYear}! ♥` : 'Screenshot Le Lo — Pact Locked!'}
                  </h2>
                  <p className="mx-auto max-w-md font-handwriting text-2xl sm:text-3xl text-white">
                    “{data.toastMessage}”
                  </p>

                  {isPartner && (
                    <div className="mx-auto mt-5 max-w-xl space-y-3 rounded-2xl border border-[#FF8FAB]/35 bg-white/5 p-4 text-left">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F2DFB1]">
                        <Ticket className="h-4 w-4 text-[#FF8FAB]" />
                        Tap to Claim Your {data.targetYear} Love Coupons ♥
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {PARTNER_LOVE_COUPONS.map((coupon, idx) => {
                          const claimed = Boolean(claimedCoupons[idx]);
                          return (
                            <button
                              key={coupon.title}
                              type="button"
                              onClick={() => handleClaimCoupon(idx)}
                              style={{ touchAction: 'manipulation' }}
                              className={`min-h-[76px] rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                                claimed
                                  ? 'border-[#F2DFB1] bg-[#ED185F]/30'
                                  : 'border-dashed border-white/25 bg-white/5 hover:border-[#FF8FAB]'
                              }`}
                            >
                              <p className="text-xs font-bold text-white">{coupon.title}</p>
                              <p className="mt-1 text-[11px] text-white/75">{coupon.note}</p>
                              <span className="mt-2 inline-block rounded-full bg-[#F2DFB1]/20 px-2 py-0.5 text-[10px] font-bold text-[#F2DFB1]">
                                {claimed ? 'CLAIMED ♥' : 'Tap to Claim'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setChapter('memories')}
                    style={{ touchAction: 'manipulation' }}
                    className="fm-cta-pink min-h-[48px] rounded-full px-8 py-3.5 text-sm font-bold text-white"
                  >
                    Next: Flip Polaroids &amp; Scratch Secret Voucher →
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl">
                <Wand2 className="mx-auto h-8 w-8 text-[#F2DFB1]" />
                <h2 className="mt-2 font-display text-3xl font-bold">
                  {isFamily ? `Family Wishes Wheel for ${data.targetYear}` : `Midnight Toast & Lucky Wheel`}
                </h2>
                <div className="my-6 flex items-center justify-center gap-4">
                  <motion.div
                    animate={clinked ? { x: 14, rotate: 16 } : { x: 0, rotate: -6 }}
                    className="flex h-20 w-16 items-center justify-center rounded-2xl border border-[#F2DFB1]/45 bg-[#F2DFB1]/15"
                  >
                    <GlassWater className="h-9 w-9 text-[#F2DFB1]" />
                  </motion.div>
                  <motion.div
                    animate={clinked ? { x: -14, rotate: -16 } : { x: 0, rotate: 6 }}
                    className="flex h-20 w-16 items-center justify-center rounded-2xl border border-[#FF8FAB]/45 bg-[#ED185F]/15"
                  >
                    <GlassWater className="h-9 w-9 text-[#FF8FAB]" />
                  </motion.div>
                </div>
                {!clinked && (
                  <button
                    type="button"
                    onClick={() => {
                      setClinked(true);
                      fireConfetti({ particleCount: 90, spread: 85, colors: palette });
                    }}
                    style={{ touchAction: 'manipulation' }}
                    className="mb-6 min-h-[44px] rounded-full bg-[#F2DFB1] px-6 py-2.5 text-xs font-bold text-[#181728]"
                  >
                    Cheers to {data.targetYear}! 🥂
                  </button>
                )}

                <div className="mx-auto flex flex-col items-center">
                  <motion.button
                    type="button"
                    onClick={handleSpinFortune}
                    animate={{ rotate: wheelRotation }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                    className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-[#F2DFB1] bg-[conic-gradient(#ED185F_0deg_90deg,#5B3E96_90deg_180deg,#D8B467_180deg_270deg,#1E2749_270deg_360deg)] shadow-xl"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#151424] text-[#F2DFB1]">
                      <RotateCw className="h-4 w-4" />
                    </span>
                  </motion.button>
                  {revealedWishes.length > 0 && (
                    <p className="mt-4 rounded-xl bg-white/10 px-4 py-2 font-handwriting text-2xl text-[#F2DFB1]">
                      {data.fortuneWishes[revealedWishes[revealedWishes.length - 1]]}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setChapter('memories')}
                  className="fm-cta-pink mt-6 rounded-full px-8 py-3 text-sm font-bold text-white"
                >
                  Next: Flip Polaroids &amp; Scratch Card →
                </button>
              </div>
              <SkyLanternStage recipientName={gift.recipientName} senderName={gift.senderName} />
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* CHAPTER 4: 3D FLIPPABLE POLAROIDS + GOLD FOIL SCRATCH VOUCHER         */}
      {/* ===================================================================== */}
      {chapter === 'memories' && (
        <div className="space-y-8">
          <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
              Interactive Polaroid Table
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
              Tap Any Card to Flip in 3D &amp; Read Its Back Note
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(gift.photos.length > 0
                ? gift.photos.map((p, idx) => ({
                    id: idx,
                    img: p.url,
                    front: p.caption || `Memory #${idx + 1}`,
                    back: data.memoriesOfYear[idx % data.memoriesOfYear.length] || data.toastMessage,
                  }))
                : data.memoriesOfYear.map((m, idx) => ({
                    id: idx,
                    img: '',
                    front: `2026 Moment #${idx + 1}`,
                    back: m,
                  }))
              ).map((card, idx) => {
                const flipped = Boolean(flippedCards[card.id]);
                return (
                  <div key={card.id} className="fm-perspective h-72">
                    <motion.button
                      type="button"
                      onClick={() => setFlippedCards((prev) => ({ ...prev, [card.id]: !prev[card.id] }))}
                      animate={{ rotateY: flipped ? 180 : 0 }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className={`relative h-full w-full cursor-pointer text-left focus:outline-none ${
                        idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                      }`}
                    >
                      {/* Front Polaroid */}
                      <div className="fm-backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl bg-white p-3.5 text-[#181728] shadow-2xl">
                        {card.img ? (
                          <img src={card.img} alt={card.front} className="h-48 w-full rounded-xl object-cover" />
                        ) : (
                          <div className="flex h-48 w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#FCEBF1] to-[#FFFDF9] p-4 text-center">
                            <Heart className="h-8 w-8 fill-[#ED185F] text-[#ED185F]" />
                            <p className="mt-2 font-display text-xl font-bold text-[#181728]">{card.front}</p>
                          </div>
                        )}
                        <div className="flex items-center justify-between pt-2">
                          <span className="truncate font-handwriting text-xl">{card.front}</span>
                          <span className="text-[10px] font-bold uppercase text-[#ED185F]">Tap to flip ↻</span>
                        </div>
                      </div>

                      {/* Back Secret Handwritten Note */}
                      <div
                        style={{ transform: 'rotateY(180deg)' }}
                        className="fm-backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#D8B467] bg-[#FFFDF9] p-6 text-center text-[#181728] shadow-2xl"
                      >
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#ED185F]">
                          Back-of-Photo Note ♥
                        </p>
                        <p className="mt-3 font-handwriting text-2xl leading-snug">“{card.back}”</p>
                        <span className="mt-4 text-[10px] font-semibold text-[#5E535D]">(tap to flip back)</span>
                      </div>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Scratch-Off Secret Voucher */}
          <ScratchRevealCard
            recipientName={gift.recipientName}
            secretText={
              data.arrowMessage ||
              data.toastMessage ||
              `2027 VIP Pass: Valid for unlimited hugs & one surprise date!`
            }
          />

          <div className="text-center">
            <button
              type="button"
              onClick={() => setChapter('capsule')}
              className="fm-cta-pink rounded-full px-8 py-3.5 text-sm font-bold text-white"
            >
              Open Your {data.targetYear} Secret Time Capsule →
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CHAPTER 5: 2027 TIME CAPSULE + RESOLUTIONS VAULT + SEALED LETTER      */}
      {/* ===================================================================== */}
      {chapter === 'capsule' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#D8B467]/45 bg-white/10 p-6 sm:p-8 text-white backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
              <Lock className="h-4 w-4" />
              {data.targetYear} Wishes &amp; Time Capsule
            </div>
            <h2 className="mt-2 text-center font-display text-3xl sm:text-4xl font-bold">
              {isPartner ? `Our 3 Love Promises for ${data.targetYear}` : `3 Wishes Carried Into ${data.targetYear}`}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {data.resolutions.filter(Boolean).map((res, i) => (
                <div key={i} className="rounded-2xl border border-[#F2DFB1]/30 bg-white/10 p-4 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                    {isPartner ? `Promise ♥ #${i + 1}` : `Wish #${i + 1}`}
                  </span>
                  <p className="mt-2 font-handwriting text-2xl text-white">{res}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl">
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
                  ? `Tap wax seal to open my ${data.targetYear} time-capsule love note ♥`
                  : `Tap wax seal to read your ${data.targetYear} note`
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
