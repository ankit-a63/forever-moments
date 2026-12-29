import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Flame,
  Gift,
  Heart,
  Mail,
  MessageCircle,
  Music2,
  QrCode,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { OCCASIONS } from '@/data/occasions';
import { MUSIC_CATALOG } from '@/music/catalog';
import { audioEngine } from '@/music/audioEngine';
import type { MusicLanguage, OccasionSlug } from '@/types/gift';

const CHAT_FAQ: Array<{ chip: string; q: string; a: string }> = [
  {
    chip: 'Is it really 100% free?',
    q: 'Is Forever Moments really 100% free?',
    a: 'Yes! There is zero payment, zero subscription, and zero checkout page. Create, preview, and share privately for free.',
  },
  {
    chip: 'Does my person need an app?',
    q: 'Do they need to download an app or log in?',
    a: 'Not at all. Your link opens straight inside WhatsApp’s browser, Chrome, or Safari on any phone.',
  },
  {
    chip: 'How does music work?',
    q: 'Can I add Hindi or English romantic music?',
    a: 'Yes! Once you pick an occasion, our Smart Music Selector filters Hindi & English tracks (including our romantic violin score) automatically—or lets you paste a YouTube/Spotify link.',
  },
  {
    chip: 'How private is my link?',
    q: 'Who can see the gift I make?',
    a: 'Only whoever has your private unpredictable link (plus optional password lock & 90-day auto-expiry). There is no public directory.',
  },
];

const POLAROID_TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-1', '-rotate-2', 'rotate-2', '-rotate-1'];

function PolaroidScene({ slug }: { slug: OccasionSlug }) {
  switch (slug) {
    case 'new-year':
      return (
        <div className="relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-xl bg-[radial-gradient(circle_at_50%_20%,#3E1E68_0%,#110D22_78%)] p-3 text-center text-white">
          <span className="rounded-full border border-[#F2DFB1]/40 bg-[#F2DFB1]/15 px-3 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#F2DFB1]">
            12:00 AM · Jan 1
          </span>
          <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#F2DFB1]">2027 ✨</p>
          <p className="mt-0.5 font-handwriting text-lg text-[#FF8FAB]">Tap sky for fireworks!</p>
          <span className="mt-2 inline-block rounded-full bg-gradient-to-r from-[#D8B467] to-[#ED185F] px-4 py-1 text-[10px] font-bold text-white shadow">
            Ring in 2027 🎉
          </span>
        </div>
      );
    case 'birthday':
      return (
        <div className="fm-starry-plum flex h-40 flex-col items-center justify-center rounded-xl p-3 text-center text-white">
          <div className="w-full rounded-xl border border-[#F2DFB1]/25 bg-white/5 p-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/65">A surprise for</p>
            <p className="font-handwriting text-2xl font-bold text-[#F2DFB1]">Ananya</p>
            <p className="text-[9px] text-white/70">Rahul made this — just for you.</p>
            <span className="mt-2 inline-block rounded-full bg-gradient-to-r from-[#FF7A59] to-[#F5A65B] px-5 py-1 text-[10px] font-bold text-white shadow">
              Unwrap it ✨
            </span>
          </div>
        </div>
      );
    case 'special-someone':
      return (
        <div className="flex h-40 flex-col items-center justify-center rounded-xl bg-gradient-to-b from-[#FFFDF9] to-[#F8E7D2] p-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#ED185F]/45 bg-[#FCEBF1] shadow-sm">
            <Gift className="h-7 w-7 text-[#ED185F]" />
          </div>
          <p className="mt-2 font-handwriting text-2xl font-bold text-[#9B1B4E]">For you, Ananya.</p>
          <p className="text-[9px] text-[#5E535D]">(tap to open)</p>
        </div>
      );
    case 'friendship':
      return (
        <div className="flex h-40 flex-col items-center justify-center rounded-xl bg-[#113C40] p-3 text-white">
          <div className="flex h-32 w-24 flex-col items-center justify-center rounded-t-md border-4 border-[#1D5B62] bg-[#164A50] shadow-inner">
            <span className="h-8 w-8 rounded-full border-4 border-[#D8B467] shadow-[0_2px_10px_rgba(216,180,103,0.5)]" />
          </div>
        </div>
      );
    case 'anniversary':
      return (
        <div className="fm-starry-plum flex h-40 flex-col items-center justify-center rounded-xl p-3 text-center text-white">
          <div className="w-full rounded-xl border border-[#F2DFB1]/25 bg-white/5 p-3">
            <p className="font-handwriting text-xl font-bold text-[#F2DFB1]">Ananya &amp; Rahul</p>
            <p className="text-[9px] text-white/70">Rahul made this — just for you.</p>
            <span className="mt-2.5 inline-block rounded-full bg-gradient-to-r from-[#8B163D] to-[#C81E56] px-5 py-1 text-[10px] font-bold text-white shadow">
              Unwrap it ✨
            </span>
          </div>
        </div>
      );
    case 'proposal':
      return (
        <div className="flex h-40 flex-col items-center justify-center rounded-xl bg-[#FCEBF1] p-3 text-center">
          <div className="w-full rounded-xl bg-white p-3 shadow-sm">
            <Music2 className="mx-auto h-4 w-4 text-[#181728]" />
            <p className="mt-1 text-[11px] font-bold text-[#181728]">Rahul has a surprise for you 💗</p>
            <span className="mt-2 inline-block rounded-full bg-[#ED185F] px-4 py-1 text-[10px] font-bold text-white">
              Begin the moment ✨
            </span>
          </div>
        </div>
      );
    case 'apology':
      return (
        <div className="flex h-40 flex-col items-center justify-center rounded-xl bg-[#EEF4FF] p-3 text-center">
          <div className="w-full rounded-xl bg-white p-3 shadow-sm">
            <Mail className="mx-auto h-4 w-4 text-[#ED185F]" />
            <p className="mt-1 text-[11px] font-bold text-[#181728]">Someone made this for you 💙</p>
            <span className="mt-2 inline-block rounded-full bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-5 py-1 text-[10px] font-bold text-white">
              Open it 💙
            </span>
          </div>
        </div>
      );
    case 'puzzle':
      return (
        <div className="flex h-40 flex-col justify-between rounded-xl border border-[#181728]/10 bg-[#FFFDF9] p-3 text-left text-[#181728]">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-widest text-[#ED185F]">Photo Puzzle</p>
            <p className="mt-0.5 font-display text-base font-bold leading-tight">
              Make them <em className="text-[#D89B2B]">earn</em> the picture 🧩
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="rounded border border-[#181728]/15 bg-[#FFF8FA] px-2 py-1 text-[9px] text-[#5E535D]">
              Their name...
            </div>
            <div className="rounded border border-[#181728]/15 bg-[#FFF8FA] px-2 py-1 text-[9px] text-[#5E535D]">
              Secret message...
            </div>
          </div>
        </div>
      );
    default:
      return (
        <div className="flex h-40 flex-col items-center justify-center rounded-xl bg-[#271612] p-3 text-center text-white">
          <div className="flex h-24 w-28 items-center justify-center gap-1 rounded-t-full border-2 border-[#D8B467]/60 bg-[#5C3120] shadow-inner">
            <span className="h-3 w-3 rounded-full bg-[#F2DFB1]" />
            <span className="h-3 w-3 rounded-full bg-[#F2DFB1]" />
          </div>
          <span className="mt-1.5 font-handwriting text-base text-[#F2DFB1]">Warm golden doors</span>
        </div>
      );
  }
}

export function HomePage() {
  const reduceMotion = useReducedMotion();
  const [heroName, setHeroName] = useState('Ananya');
  const [tagFlipped, setTagFlipped] = useState(false);

  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);
  const [activeLang, setActiveLang] = useState<MusicLanguage>('Hindi');
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = audioEngine.subscribe(() => {
      const st = audioEngine.getStatus();
      setPreviewTrackId(st.isPlaying ? st.trackId : null);
    });
    return () => {
      unsub();
      audioEngine.stop(false);
    };
  }, []);

  const [chatHistory, setChatHistory] = useState<Array<{ q: string; a: string }>>([
    { q: CHAT_FAQ[0].q, a: CHAT_FAQ[0].a },
  ]);
  const [candleLit, setCandleLit] = useState(true);

  // Heavy-damped spatial cursor parallax for luxury editorial 3D depth
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 85, damping: 28 });
  const smoothY = useSpring(rawY, { stiffness: 85, damping: 28 });

  const watermarkX = useTransform(smoothX, [-0.5, 0.5], [18, -18]);
  const watermarkY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);
  const tagParallaxX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const tagParallaxY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);
  const phoneParallaxX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const phoneParallaxY = useTransform(smoothY, [-0.5, 0.5], [16, -16]);
  const spotlightBg = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) =>
      `radial-gradient(560px circle at ${Math.round((x + 0.5) * 100)}% ${Math.round(
        (y + 0.5) * 100,
      )}%, rgba(237, 24, 95, 0.12), transparent 65%)`,
  );

  function handleHeroPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  const displayName = heroName.trim() || 'Someone Special';
  const signatureOccasions = OCCASIONS.slice(0, 8);
  const showcaseTracks = MUSIC_CATALOG.filter((t) => t.language === activeLang).slice(0, 3);

  async function toggleSampleTrack(trackId: string) {
    if (previewTrackId === trackId) {
      audioEngine.stop();
      setPreviewTrackId(null);
      return;
    }
    const track = MUSIC_CATALOG.find((t) => t.id === trackId);
    if (!track) return;
    await audioEngine.playTrack(track, { loop: false, maxDurationMs: 28000 });
    setPreviewTrackId(trackId);
  }

  function handleAskChip(item: (typeof CHAT_FAQ)[number]) {
    setChatHistory((prev) => [...prev, { q: item.q, a: item.a }]);
  }

  return (
    <MainLayout>
      {/* 1. CINEMATIC 3D PARALLAX EDITORIAL HERO */}
      <section
        onPointerMove={handleHeroPointerMove}
        className="relative overflow-hidden bg-[#FFF8FA] pt-10 pb-20 sm:pt-16 sm:pb-28"
      >
        {/* Cursor-tracking Caustic Glow + Subtle Floating Stardust (Zero Petals on Homepage) */}
        {!reduceMotion && (
          <>
            <motion.div
              aria-hidden="true"
              style={{ background: spotlightBg }}
              className="pointer-events-none absolute inset-0"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {[...Array(10)].map((_, idx) => (
                <motion.span
                  key={idx}
                  className="absolute h-1.5 w-1.5 rounded-full bg-[#D8B467]/45"
                  style={{
                    left: `${(idx * 11 + 8) % 92}%`,
                    top: `${(idx * 17 + 12) % 86}%`,
                  }}
                  animate={{ y: [0, -10, 0], opacity: [0.25, 0.75, 0.25] }}
                  transition={{ duration: 4 + (idx % 3), repeat: Infinity, delay: idx * 0.35 }}
                />
              ))}
            </div>
          </>
        )}

        {/* Monumental Background Serif Watermark (Depth -1) */}
        <motion.div
          aria-hidden="true"
          style={reduceMotion ? undefined : { x: watermarkX, y: watermarkY }}
          className="pointer-events-none absolute inset-x-0 top-12 flex justify-center overflow-hidden select-none"
        >
          <span className="font-display text-[8rem] sm:text-[13rem] font-bold italic tracking-tighter text-[#ED185F]/[0.04]">
            Forever
          </span>
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Column */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ED185F]/20 bg-[#FCEBF1]/90 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#ED185F] backdrop-blur-sm">
                <Heart className="h-3.5 w-3.5 fill-[#ED185F]" />
                Personalized Digital Gifts That Feel Real
              </span>

              <h1 className="mt-5 font-display text-5xl font-bold leading-[1.04] text-[#181728] sm:text-6xl lg:text-7xl">
                Who is it for?
              </h1>

              {/* Live Handwritten Name Input */}
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <label htmlFor="hero-recipient-name" className="text-base font-medium text-[#5E535D]">
                  Type their name:
                </label>
                <input
                  id="hero-recipient-name"
                  type="text"
                  maxLength={24}
                  value={heroName}
                  onChange={(e) => setHeroName(e.target.value)}
                  placeholder="Aarav or Ananya..."
                  className="w-60 border-b-2 border-dashed border-[#ED185F]/65 bg-transparent pb-1 font-handwriting text-4xl font-bold text-[#ED185F] placeholder:text-[#ED185F]/35 focus:border-[#ED185F] focus:outline-none"
                />
              </div>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5E535D] sm:text-lg">
                Step behind velvet stage curtains into 3D gift boxes, custom-message heart arrows,
                volumetric birthday cakes, and Hindi or English romantic music—shared via one private link.
              </p>

              {/* Perforated Postage Stamp FREE Badge */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <div className="fm-postage-stamp inline-flex items-center gap-2.5 rounded-lg px-4 py-2">
                  <span className="font-display text-2xl font-bold text-[#ED185F]">100% FREE</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5E535D]">
                    No Payment · Ever
                  </span>
                </div>
                <span className="text-xs font-medium text-[#5E535D]">
                  Private link · Active up to 365 days · No app needed
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={`/create/birthday?for=${encodeURIComponent(displayName)}`}
                  className="fm-cta-pink inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-base font-bold text-white transition"
                >
                  Make {displayName}&apos;s gift
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-full border border-[#181728]/15 bg-white/90 px-6 py-4 text-sm font-semibold text-[#181728] backdrop-blur-sm transition hover:border-[#ED185F]/40"
                >
                  See how it works
                </Link>
              </div>
            </motion.div>

            {/* Right Column: Multi-Depth 3D Parallax Floating Tag + Starry Phone */}
            <div className="relative flex flex-col items-center justify-center gap-6 sm:flex-row lg:col-span-6">
              {/* Layer Depth +1: Hanging 3D 180-Flip Gift Tag */}
              <motion.div
                style={reduceMotion ? undefined : { x: tagParallaxX, y: tagParallaxY }}
                className="relative flex flex-col items-center fm-perspective"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#D8B467] shadow ring-4 ring-[#FFF8FA]" />
                <svg viewBox="0 0 24 46" className="-my-1 h-10 w-6 text-[#D8B467]" fill="none" aria-hidden="true">
                  <path d="M12 0 C18 10, 6 18, 12 28 C16 34, 10 40, 12 46" stroke="currentColor" strokeWidth="2" />
                </svg>

                <motion.button
                  type="button"
                  whileHover={reduceMotion ? undefined : { y: -4 }}
                  animate={reduceMotion ? undefined : { rotateY: tagFlipped ? 180 : 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  onClick={() => setTagFlipped((f) => !f)}
                  aria-label="Tap to flip preview gift tag in 3D"
                  className="relative h-56 w-52 cursor-pointer text-left focus:outline-none"
                >
                  <div className="fm-backface-hidden absolute inset-0 rounded-2xl border border-[#ED185F]/20 bg-[#FFFDF9] p-5 text-center shadow-[0_22px_45px_-14px_rgba(24,23,40,0.24)]">
                    <span className="mx-auto mb-3 block h-2.5 w-2.5 rounded-full border border-[#D8B467] bg-[#FFF8FA]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E535D]">
                      Special Delivery
                    </p>
                    <p className="mt-2 font-handwriting text-3xl font-bold text-[#ED185F]">
                      For {displayName}
                    </p>
                    <p className="mt-2 text-xs text-[#5E535D]">Velvet curtains &amp; music</p>
                    <p className="mt-4 inline-flex items-center gap-1 font-handwriting text-base text-[#6B3FA0]">
                      <Sparkles className="h-3.5 w-3.5" /> tap me to flip in 3D!
                    </p>
                  </div>

                  <div
                    style={{ transform: 'rotateY(180deg)' }}
                    className="fm-backface-hidden absolute inset-0 rounded-2xl border border-[#D8B467]/45 bg-[#FFFDF9] p-5 text-xs text-[#181728] shadow-[0_22px_45px_-14px_rgba(24,23,40,0.24)]"
                  >
                    <span className="mx-auto mb-2 block h-2.5 w-2.5 rounded-full border border-[#D8B467] bg-[#FFF8FA]" />
                    <p className="font-handwriting text-xl font-bold text-[#ED185F]">Inside your gift:</p>
                    <p className="mt-1.5">• Velvet 3D Curtains</p>
                    <p>• 3D Gift Box &amp; Cake</p>
                    <p>• Custom Heart Arrow</p>
                    <p>• Drifting flower petals</p>
                    <p>• Hindi &amp; English music</p>
                    <p className="pt-2 font-handwriting text-sm text-[#5E535D]">(tap to flip back)</p>
                  </div>
                </motion.button>
              </motion.div>

              {/* Layer Depth +2: Floating 3D Tilting Starry Phone */}
              <motion.div style={reduceMotion ? undefined : { x: phoneParallaxX, y: phoneParallaxY }}>
                <Tilt3DCard maxTilt={12}>
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, rotate: 2, y: 20 }}
                    animate={{ opacity: 1, rotate: 2, y: 0 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    className="w-64 rounded-[2.4rem] border-[7px] border-[#181728] bg-[#181728] p-2 shadow-[0_32px_64px_-12px_rgba(24,23,40,0.45)]"
                  >
                    <div className="fm-starry-plum flex h-[410px] flex-col items-center justify-between rounded-[1.9rem] p-5 text-center text-white">
                      <span className="h-1.5 w-14 rounded-full bg-white/20" />
                      <div style={{ transform: 'translateZ(26px)' }}>
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ED185F]/25 text-[#F2DFB1]">
                          <Gift className="h-6 w-6" />
                        </span>
                        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
                          Forever Moments
                        </p>
                        <h2 className="mt-2 font-display text-2xl font-bold">
                          A surprise for {displayName}
                        </h2>
                        <p className="mt-2 text-xs text-white/75">
                          Open the velvet curtains &amp; hear the music
                        </p>
                      </div>
                      <Link
                        to="/occasions/birthday"
                        className="fm-cta-pink w-full rounded-full py-2.5 text-xs font-bold text-white"
                      >
                        Preview Experience →
                      </Link>
                    </div>
                  </motion.div>
                </Tilt3DCard>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OCCASION POLAROID GRID — Scroll-Revealed 3D Cards */}
      <section className="fm-polka-blush border-y border-[#ED185F]/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ED185F]">
              Handcrafted Templates
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold text-[#181728] sm:text-5xl">
              Pick the occasion
            </h2>
            <p className="mt-3 text-base text-[#5E535D]">
              Each gift is its own unique 3D world—never the same experience twice. Always 100% free.
            </p>
          </motion.div>

          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {signatureOccasions.map((occ, idx) => (
              <motion.div
                key={occ.slug}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: (idx % 4) * 0.08 }}
              >
                <Tilt3DCard maxTilt={10}>
                  <div
                    className={`group relative rounded-2xl bg-white p-4 pb-5 shadow-[0_14px_34px_-12px_rgba(24,23,40,0.16)] transition duration-300 ${
                      POLAROID_TILTS[idx % POLAROID_TILTS.length]
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="fm-washi-tape absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-1 rounded-sm"
                    />

                    <PolaroidScene slug={occ.slug} />

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-[#181728]">{occ.shortTitle}</h3>
                      <span className="rounded-full bg-[#FCEBF1] px-2.5 py-0.5 text-[11px] font-bold text-[#ED185F]">
                        FREE
                      </span>
                    </div>

                    <p className="mt-1 font-handwriting text-xl leading-snug text-[#5E535D]">{occ.tagline}</p>

                    <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#181728]/10 pt-3">
                      <Link
                        to={`/occasions/${occ.slug}`}
                        className="text-xs font-semibold text-[#5E535D] hover:text-[#ED185F]"
                      >
                        Live demo
                      </Link>
                      <Link
                        to={`/create/${occ.slug}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[#181728] px-3.5 py-1.5 text-xs font-semibold text-white transition group-hover:bg-[#ED185F]"
                      >
                        Create <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/occasions"
              className="inline-flex items-center gap-2 rounded-full border border-[#ED185F]/30 bg-white px-7 py-3 text-sm font-bold text-[#181728] shadow-sm transition hover:border-[#ED185F] hover:text-[#ED185F]"
            >
              See all 18 occasions (New Year 2027, Mother&apos;s Day, Travel Journal &amp; more)
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. "Three steps, all on your phone" */}
      <section className="bg-[#FFF8FA] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-4xl font-bold text-[#181728] sm:text-5xl">
              Three steps, all on your phone
            </h2>
            <p className="mt-2 text-base text-[#5E535D]">
              Tap any step below to see what happens on your screen.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              {[
                {
                  num: '1',
                  title: 'Fill it in & pick music',
                  desc: 'Enter their name, upload favorite photos, use one-tap writing sparks, and choose a Hindi or English soundtrack.',
                },
                {
                  num: '2',
                  title: 'Watch the full preview free',
                  desc: 'Walk through the velvet curtains, 3D cake, heart arrow, and wax seal yourself on mobile or desktop first.',
                },
                {
                  num: '3',
                  title: 'Send the private link',
                  desc: 'Get your unpredictable link & QR code instantly—zero payment—and share straight to WhatsApp or Instagram.',
                },
              ].map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => setActiveStep(idx as 0 | 1 | 2)}
                    className={`w-full rounded-2xl border p-6 text-left transition ${
                      isActive
                        ? 'border-[#ED185F]/30 bg-white shadow-[0_16px_38px_-14px_rgba(237,24,95,0.2)]'
                        : 'border-transparent bg-white/60 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          isActive ? 'bg-[#ED185F] text-white' : 'bg-[#FCEBF1] text-[#ED185F]'
                        }`}
                      >
                        {item.num}
                      </span>
                      <div className="flex-1">
                        <h3 className="font-display text-2xl font-bold text-[#181728]">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#5E535D]">{item.desc}</p>
                        {isActive && (
                          <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#FCEBF1]">
                            <motion.div
                              initial={{ width: '0%' }}
                              animate={{ width: '100%' }}
                              transition={{ duration: 0.7 }}
                              className="h-full bg-gradient-to-r from-[#ED185F] to-[#FF5874]"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center lg:col-span-6">
              <Tilt3DCard maxTilt={10}>
                <div className="w-72 rounded-[2.5rem] border-[8px] border-[#181728] bg-[#181728] p-2 shadow-2xl">
                  <div className="flex h-[430px] flex-col justify-between rounded-[2rem] bg-[#FFFDF9] p-5 text-[#181728]">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#ED185F]">
                      <span>Forever Moments</span>
                      <span>Step {activeStep + 1} / 3</span>
                    </div>

                    {activeStep === 0 && (
                      <div className="space-y-3">
                        <div className="rounded-xl bg-[#FCEBF1] p-3">
                          <p className="text-[10px] font-bold uppercase text-[#ED185F]">Recipient</p>
                          <p className="font-handwriting text-2xl font-bold">{displayName}</p>
                        </div>
                        <div className="rounded-xl border border-dashed border-[#ED185F]/35 p-3 text-xs">
                          <p className="font-semibold">Music Matched:</p>
                          <p className="text-[#5E535D]">Hindi · Violin Romance / Piano</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="h-16 rounded-lg bg-[#FDF1F4] flex items-center justify-center text-xs text-[#5E535D]">
                            Photo #1
                          </div>
                          <div className="h-16 rounded-lg bg-[#FDF1F4] flex items-center justify-center text-xs text-[#5E535D]">
                            Photo #2
                          </div>
                        </div>
                      </div>
                    )}

                    {activeStep === 1 && (
                      <div className="fm-starry-plum flex flex-1 my-3 flex-col items-center justify-center rounded-2xl p-4 text-center text-white">
                        <Sparkles className="h-8 w-8 text-[#F2DFB1]" />
                        <p className="mt-2 font-display text-2xl font-bold">Open Velvet Curtains</p>
                        <p className="mt-1 text-xs text-white/75">
                          Preview every 3D animation &amp; soundtrack completely free.
                        </p>
                      </div>
                    )}

                    {activeStep === 2 && (
                      <div className="space-y-3 text-center">
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border border-[#181728]/10 bg-white shadow-sm">
                          <QrCode className="h-16 w-16 text-[#181728]" />
                        </div>
                        <p className="rounded-lg bg-[#FCEBF1] px-3 py-2 font-mono text-[11px] text-[#181728]">
                          /s/x8KmQ9pL2vR7
                        </p>
                        <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1F9D55] py-2 text-xs font-bold text-white">
                          <MessageCircle className="h-3.5 w-3.5" /> Sent on WhatsApp
                        </span>
                      </div>
                    )}

                    <Link
                      to="/create"
                      className="fm-cta-pink block rounded-full py-2.5 text-center text-xs font-bold text-white"
                    >
                      Try It Free Now →
                    </Link>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SMART MUSIC SHOWCASE (Hindi & English) */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="fm-starry-plum rounded-3xl border border-[#D8B467]/35 p-8 sm:p-12 text-white shadow-editorial">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#F2DFB1]">
                <Music2 className="h-4 w-4" /> Smart Romantic Soundtracks
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
                Hindi &amp; English Music Included
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                Choose our Hindi Unplugged Love ballad, Mohabbatein violin dhun, piano &amp; birthday themes—or
                paste any permitted Arijit Singh / Bollywood YouTube or Spotify link inside the gift builder!
              </p>

              <div className="mt-6 inline-flex rounded-full border border-white/15 bg-white/10 p-1">
                {(['Hindi', 'English'] as MusicLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLang(lang)}
                    className={`rounded-full px-6 py-2 text-xs font-bold transition ${
                      activeLang === lang ? 'bg-[#ED185F] text-white' : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-6">
              {showcaseTracks.map((track) => {
                const active = previewTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
                  >
                    <div>
                      <p className="font-semibold text-white">{track.title}</p>
                      <p className="text-xs text-white/70">
                        {track.artist} · {track.language} · {track.durationLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleSampleTrack(track.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                        active
                          ? 'bg-[#ED185F] text-white shadow-lg'
                          : 'bg-[#F2DFB1] text-[#181728] hover:bg-white'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {active ? 'Stop Song' : 'Listen'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. TAPED REACTION QUOTES */}
      <section className="fm-polka-blush border-y border-[#ED185F]/10 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-4xl font-bold text-[#181728] sm:text-5xl">
            Moments people kept forever
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                quote: '“She popped every balloon on her midnight call and cried happy tears reading the letter.”',
                meta: 'Birthday Surprise · Delhi',
                tilt: '-rotate-1',
              },
              {
                quote: '“The 9-room Friendship Museum and our solved photo puzzle made my best friend laugh for twenty minutes straight.”',
                meta: 'Friendship Museum · Lucknow',
                tilt: 'rotate-1',
              },
              {
                quote: '“The violin melody and custom heart arrow hit me straight in the feels—completely unforgettable.”',
                meta: 'Special Someone · Mumbai',
                tilt: '-rotate-1',
              },
            ].map((card) => (
              <Tilt3DCard key={card.meta} maxTilt={8}>
                <div
                  className={`relative rounded-2xl bg-white p-6 shadow-[0_14px_34px_-12px_rgba(24,23,40,0.14)] ${card.tilt}`}
                >
                  <span
                    aria-hidden="true"
                    className="fm-washi-tape absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 rounded-sm"
                  />
                  <p className="mt-2 font-handwriting text-2xl leading-snug text-[#181728]">{card.quote}</p>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[#ED185F]">{card.meta}</p>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE CHAT-STYLE FAQ */}
      <section className="bg-[#FFF8FA] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ED185F]">Quick Answers</p>
              <h2 className="mt-2 font-display text-4xl font-bold text-[#181728] sm:text-5xl">
                Ask us anything before you start
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5E535D]">
                Tap any question inside the chat card to get an instant answer—no signup or payment wall ever.
              </p>
              <div className="mt-6 space-y-2 text-sm text-[#181728]">
                <p className="flex items-center gap-2"><Check className="h-4 w-4 text-[#ED185F]" /> 100% Free to create &amp; share</p>
                <p className="flex items-center gap-2"><Check className="h-4 w-4 text-[#ED185F]" /> Works in WhatsApp &amp; all mobile browsers</p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-[#ED185F]/20 bg-white shadow-editorial">
                <div className="flex items-center justify-between border-b border-[#ED185F]/10 bg-[#FFFDF9] px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ED185F] text-white">
                      <Heart className="h-4 w-4 fill-white" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#181728]">Forever Moments Help</p>
                      <p className="text-[11px] text-emerald-700">Always free · Instant answers</p>
                    </div>
                  </div>
                  <Link to="/faq" className="text-xs font-semibold text-[#ED185F] hover:underline">
                    Full FAQ →
                  </Link>
                </div>

                <div className="max-h-72 space-y-3 overflow-y-auto bg-[#FCEBF1]/45 p-5">
                  {chatHistory.map((item, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-end">
                        <span className="max-w-[82%] rounded-2xl rounded-br-sm bg-[#ED185F] px-4 py-2 text-xs font-semibold text-white">
                          {item.q}
                        </span>
                      </div>
                      <div className="flex justify-start">
                        <span className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-xs leading-relaxed text-[#181728] shadow-sm">
                          {item.a}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[#ED185F]/10 bg-white p-4">
                  {CHAT_FAQ.map((chip) => (
                    <button
                      key={chip.chip}
                      type="button"
                      onClick={() => handleAskChip(chip)}
                      className="rounded-full border border-[#ED185F]/30 bg-[#FFF8FA] px-3.5 py-1.5 text-xs font-semibold text-[#ED185F] transition hover:bg-[#ED185F] hover:text-white"
                    >
                      {chip.chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE CAKE MOMENT */}
      <section className="border-t border-[#ED185F]/10 bg-[#FDF1F4] py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
            <div className="flex flex-col items-center md:col-span-5">
              <button
                type="button"
                onClick={() => setCandleLit((lit) => !lit)}
                aria-label={candleLit ? 'Blow out birthday candle' : 'Relight birthday candle'}
                className="group relative flex flex-col items-center focus:outline-none"
              >
                <div className="h-10 flex items-end justify-center">
                  {candleLit ? (
                    <motion.div
                      animate={reduceMotion ? undefined : { scale: [1, 1.15, 0.95, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="flex h-8 w-5 items-center justify-center rounded-full bg-gradient-to-t from-amber-500 to-yellow-200 shadow-[0_0_24px_rgba(245,158,11,0.85)]"
                    >
                      <Flame className="h-4 w-4 text-amber-900" />
                    </motion.div>
                  ) : (
                    <span className="font-handwriting text-lg text-[#5E535D]">~ psshh ~</span>
                  )}
                </div>

                <div className="h-12 w-3.5 rounded-t bg-gradient-to-b from-[#ED185F] via-white to-[#ED185F]" />
                <div className="h-14 w-36 rounded-t-2xl border-b-4 border-[#F4C2CE] bg-[#FF8FAB] shadow-inner" />
                <div className="h-16 w-52 rounded-2xl bg-[#FF5D8F] shadow-lg" />
                <div className="mt-1 h-3 w-60 rounded-full bg-[#D8B467]/45" />
              </button>
              <p className="mt-4 font-handwriting text-xl text-[#ED185F]">
                {candleLit ? 'Tap the flame to blow it out!' : 'Wish made! Tap again to relight'}
              </p>
            </div>

            <div className="md:col-span-7">
              <h2 className="font-display text-4xl font-bold text-[#181728] sm:text-5xl">
                {candleLit ? 'Make a wish first.' : 'Wish made. Now make theirs.'}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5E535D]">
                Schedule a midnight birthday unlock so their link counts down to 12:00 AM—then opens to
                candles they can actually light, wishes they pop one balloon at a time, and your letter.
              </p>
              <Link
                to="/create/birthday"
                className="fm-cta-pink mt-7 inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-bold text-white transition"
              >
                Create a Birthday Gift — Free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. SUPPORT POSTCARD */}
      <section className="bg-[#FFF8FA] py-16">
        <div className="mx-auto max-w-2xl px-4">
          <Tilt3DCard maxTilt={6}>
            <div className="relative -rotate-1 rounded-2xl border border-[#ED185F]/15 bg-white p-7 sm:p-9 shadow-[0_18px_40px_-14px_rgba(24,23,40,0.14)]">
              <span
                aria-hidden="true"
                className="fm-washi-tape absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-sm"
              />
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED185F]">
                    Care &amp; Privacy Guarantee
                  </p>
                  <h3 className="mt-1.5 font-display text-3xl font-bold text-[#181728]">
                    Need to edit or delete a gift?
                  </h3>
                  <p className="mt-2 text-sm text-[#5E535D]">
                    Manage local drafts, remove a share code anytime, or reach <strong className="text-[#181728]">Ankit Singh</strong> directly:
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <a
                      href="https://wa.me/916388873564"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3.5 py-1.5 text-[#128C7E] hover:bg-[#25D366]/25"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.23 1.07-2.54c.28-.31.61-.39.81-.39h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.31.79 1.3 1.69 2.1 1.16 1.03 2.13 1.35 2.44 1.5.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.21-.31.41-.26.69-.15.28.1 1.78.84 2.09.99.31.15.51.23.58.36.08.13.08.76-.16 1.44z" />
                      </svg>
                      WhatsApp: 6388873564
                    </a>
                    <a
                      href="mailto:ankitsani6288@gmail.com"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEBF1] px-3.5 py-1.5 text-[#ED185F] hover:bg-[#ED185F]/15"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      ankitsani6288@gmail.com
                    </a>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      to="/data-deletion"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#181728] px-5 py-2 text-xs font-bold text-white hover:bg-[#ED185F]"
                    >
                      Manage / Delete Gift
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#181728]/15 px-5 py-2 text-xs font-bold text-[#181728]"
                    >
                      <Send className="h-3.5 w-3.5" /> Contact Us
                    </Link>
                  </div>
                </div>

                <div className="fm-postage-stamp flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl text-center">
                  <Heart className="h-6 w-6 fill-[#ED185F] text-[#ED185F]" />
                  <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#181728]">
                    Free Forever
                  </span>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>
    </MainLayout>
  );
}
