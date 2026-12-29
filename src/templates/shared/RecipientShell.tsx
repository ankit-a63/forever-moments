import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Clock,
  Crown,
  Feather,
  Flag,
  Gem,
  Gift,
  Heart,
  KeyRound,
  Maximize2,
  Minimize2,
  Music2,
  PanelLeftClose,
  PartyPopper,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { GiftPayload, OccasionSlug } from '@/types/gift';
import { OCCASION_MAP } from '@/data/occasions';
import { MusicPlayerBar } from '@/components/MusicPlayerBar';
import { ModalDialog } from '@/components/ModalDialog';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { reportGift, getMergedMusicCatalog } from '@/services/giftService';
import { audioEngine } from '@/music/audioEngine';
import { FallingPetals } from './FallingPetals';

interface RecipientShellProps {
  gift: GiftPayload;
  isPreview?: boolean;
  onRestart?: () => void;
  children: (ctx: {
    entered: boolean;
    restartKey: number;
    closeCurtains: () => void;
  }) => ReactNode;
}

const THEME_STYLES: Record<GiftPayload['theme']['style'], string> = {
  'midnight-velvet': 'fm-starry-plum text-[#FAF6F0]',
  'champagne-ivory': 'fm-starry-plum text-[#FAF6F0]',
  'rose-petal': 'bg-gradient-to-b from-[#2A1424] via-[#3A1931] to-[#1A0F1E] text-[#FAF6F0]',
  'violet-twilight': 'bg-gradient-to-b from-[#16122B] via-[#241942] to-[#151424] text-[#FAF6F0]',
  'emerald-garden': 'bg-gradient-to-b from-[#0E1E1B] via-[#132924] to-[#0B1021] text-[#FAF6F0]',
};

type EntranceVariant =
  | 'newyear-clock'
  | 'velvet-curtain'
  | 'birthday-confetti'
  | 'wedding-doors'
  | 'anniversary-locket'
  | 'proposal-ring'
  | 'apology-silk'
  | 'arcade-vault'
  | 'keepsake-book';

function getEntranceVariant(occasion: OccasionSlug): EntranceVariant {
  if (occasion === 'new-year') return 'newyear-clock';
  if (occasion === 'friendship' || occasion === 'special-someone') return 'velvet-curtain';
  if (occasion === 'birthday') return 'birthday-confetti';
  if (occasion === 'wedding') return 'wedding-doors';
  if (occasion === 'anniversary') return 'anniversary-locket';
  if (occasion === 'proposal') return 'proposal-ring';
  if (occasion === 'apology') return 'apology-silk';
  if (occasion === 'puzzle' || occasion === 'personal-quiz' || occasion === 'virtual-gift-box') {
    return 'arcade-vault';
  }
  return 'keepsake-book';
}

const ENTRANCE_COPY: Record<
  EntranceVariant,
  {
    pill: string;
    cta: string;
    closedTitle: string;
    reopenCta: string;
    accentBg: string;
  }
> = {
  'newyear-clock': {
    pill: 'Midnight Celebration · 12:00 AM',
    cta: 'Ring in the New Year ✨ →',
    closedTitle: 'Wishes Saved Forever',
    reopenCta: 'Celebrate Again',
    accentBg: 'from-[#0D102B] via-[#2B174D] to-[#120A1E]',
  },
  'velvet-curtain': {
    pill: 'Private Theater Stage',
    cta: 'Open the Curtains (Parda Kholo) →',
    closedTitle: 'Curtains Closed',
    reopenCta: 'Reopen Curtains Anytime',
    accentBg: 'from-[#3D071D] to-[#1A0F1E]',
  },
  'birthday-confetti': {
    pill: 'Birthday Celebration Gate',
    cta: 'Pop the Surprise & Light Candles →',
    closedTitle: 'Celebration Saved',
    reopenCta: 'Celebrate Again',
    accentBg: 'from-[#42133B] via-[#2D0E2B] to-[#170B1E]',
  },
  'wedding-doors': {
    pill: 'Royal Wedding Suite',
    cta: 'Open Royal Doors →',
    closedTitle: 'Royal Doors Closed',
    reopenCta: 'Open Invitation Again',
    accentBg: 'from-[#36240E] via-[#281519] to-[#150E17]',
  },
  'anniversary-locket': {
    pill: 'Golden Keepsake Locket',
    cta: 'Unlock Our Golden Timeline →',
    closedTitle: 'Locket Gently Closed',
    reopenCta: 'Reopen Golden Locket',
    accentBg: 'from-[#2A1D12] via-[#1C1427] to-[#110D1B]',
  },
  'proposal-ring': {
    pill: 'From My Heart',
    cta: 'Reveal What My Heart Says →',
    closedTitle: 'Kept in Your Heart',
    reopenCta: 'Open Again',
    accentBg: 'from-[#340C24] via-[#1F0F2B] to-[#110918]',
  },
  'apology-silk': {
    pill: 'Honest & Gentle Note',
    cta: 'Read With an Open Heart →',
    closedTitle: 'Note Folded Gently',
    reopenCta: 'Read Note Again',
    accentBg: 'from-[#161F38] via-[#1D1B36] to-[#101224]',
  },
  'arcade-vault': {
    pill: 'Interactive Mystery Vault',
    cta: 'Unlock Mystery & Play →',
    closedTitle: 'Vault Sealed',
    reopenCta: 'Unlock Again',
    accentBg: 'from-[#131936] via-[#251646] to-[#0D1024]',
  },
  'keepsake-book': {
    pill: 'Hand-Bound Memory Book',
    cta: 'Open Keepsake Book →',
    closedTitle: 'Book Closed',
    reopenCta: 'Open Book Again',
    accentBg: 'from-[#23192D] via-[#2E1B2B] to-[#16111D]',
  },
};

/**
 * Wraps every recipient experience inside animated 3D Velvet Theater Curtains ("Parda"):
 * - Closed on arrival with golden tassel & keepsake invite card
 * - Slides curtains open in 3D when clicked, starts music & falling petals
 * - Draws curtains shut gracefully when the recipient finishes and clicks "Close Surprise"
 */
export function RecipientShell({ gift, isPreview = false, onRestart, children }: RecipientShellProps) {
  const [curtainPhase, setCurtainPhase] = useState<'opening-gate' | 'open' | 'closed-finale'>('opening-gate');
  const [curtainsParted, setCurtainsParted] = useState(false);
  const [curtainOverlayMounted, setCurtainOverlayMounted] = useState(true);
  const [cardDismissed, setCardDismissed] = useState(false);
  const [isAnimatingCurtain, setIsAnimatingCurtain] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const transitionTimerRef = useRef<number | null>(null);
  const userStoppedMusicRef = useRef(false);
  const hasAutoStartedRef = useRef(false);

  const reduceMotion = useReducedMotion();
  const meta = OCCASION_MAP[gift.occasion];
  const entranceVariant = getEntranceVariant(gift.occasion);
  const usesVelvetCurtains = entranceVariant === 'velvet-curtain';
  const isPartnerNewYear =
    gift.occasion === 'new-year' && gift.newYear?.recipientRelation === 'partner';
  const copy = isPartnerNewYear
    ? {
        ...ENTRANCE_COPY[entranceVariant],
        pill: 'Midnight Love Edition ♥',
        cta: 'Step Into 2027 With My Heart ♥ →',
        accentBg: 'from-[#3B0821] via-[#260E35] to-[#12091A]',
      }
    : ENTRANCE_COPY[entranceVariant];

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Ensure music & curtain timers stop cleanly if recipient navigates away
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      audioEngine.stop(false);
    };
  }, []);

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  // Manual close only (no automatic closing timer)
  const handleCloseCurtains = useCallback(() => {
    if (isAnimatingCurtain) return;
    clearTransitionTimer();
    setIsAnimatingCurtain(true);
    setCurtainsParted(true);
    setCardDismissed(true);
    setCurtainOverlayMounted(true);
    audioEngine.stop(true);

    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      }
    } catch {
      // Ignored
    }

    // Wait one frame with curtains outside, then glide closed cleanly
    window.requestAnimationFrame(() => {
      setCurtainsParted(false);
    });

    const durationMs = reduceMotion ? 120 : 950;
    transitionTimerRef.current = window.setTimeout(() => {
      setCurtainPhase('closed-finale');
      setCardDismissed(false);
      setIsAnimatingCurtain(false);
      window.scrollTo({ top: 0 });
    }, durationMs);
  }, [clearTransitionTimer, isAnimatingCurtain, reduceMotion]);

  // Automatically start gift music once on opening/load unless user paused or stopped it
  useEffect(() => {
    if (!gift.music.enabled) {
      audioEngine.stop(true);
      return;
    }
    if (curtainPhase === 'closed-finale' || userStoppedMusicRef.current || hasAutoStartedRef.current) {
      return;
    }

    const tryPlay = () => {
      if (userStoppedMusicRef.current || hasAutoStartedRef.current || audioEngine.getStatus().isPlaying) {
        return;
      }
      hasAutoStartedRef.current = true;
      void audioEngine
        .unlockAndPlayGiftMusic(
          gift.music,
          gift.occasion,
          meta.mood,
          getMergedMusicCatalog(),
          { loop: true },
        )
        .catch(() => {
          hasAutoStartedRef.current = false;
        });
    };

    tryPlay();

    const unlockOnFirstGesture = () => {
      tryPlay();
      if (hasAutoStartedRef.current || userStoppedMusicRef.current) {
        window.removeEventListener('pointerdown', unlockOnFirstGesture);
        window.removeEventListener('keydown', unlockOnFirstGesture);
      }
    };

    window.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
    window.addEventListener('keydown', unlockOnFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnFirstGesture);
      window.removeEventListener('keydown', unlockOnFirstGesture);
    };
  }, [curtainPhase, gift.music, gift.occasion, meta.mood]);

  function openCurtainsSmoothly() {
    if (isAnimatingCurtain) return;
    clearTransitionTimer();
    userStoppedMusicRef.current = false;
    hasAutoStartedRef.current = true;
    setIsAnimatingCurtain(true);
    setCardDismissed(true);
    setCurtainPhase('open');
    setCurtainOverlayMounted(true);
    window.scrollTo({ top: 0 });

    if (!isPreview && window.innerWidth >= 768 && !document.fullscreenElement) {
      try {
        void document.documentElement.requestFullscreen?.();
      } catch {
        // Ignored
      }
    }

    if (gift.music.enabled) {
      void audioEngine.unlockAndPlayGiftMusic(
        gift.music,
        gift.occasion,
        meta.mood,
        getMergedMusicCatalog(),
        { loop: true },
      );
    }

    if (entranceVariant === 'birthday-confetti' || entranceVariant === 'newyear-clock') {
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { y: 0.55 },
        colors:
          entranceVariant === 'newyear-clock'
            ? ['#F2DFB1', '#ED185F', '#60A5FA', '#FFFFFF']
            : ['#ED185F', '#F2DFB1', '#FF8FAB', '#60A5FA'],
      });
    }

    // Smooth bespoke opening timing per entrance type
    const slideDelay = reduceMotion ? 20 : usesVelvetCurtains || entranceVariant === 'wedding-doors' ? 180 : 60;
    const totalMs = reduceMotion
      ? 160
      : usesVelvetCurtains || entranceVariant === 'wedding-doors'
        ? 1450
        : 850;

    window.setTimeout(() => {
      setCurtainsParted(true);
    }, slideDelay);

    transitionTimerRef.current = window.setTimeout(() => {
      setCurtainOverlayMounted(false);
      setIsAnimatingCurtain(false);
    }, totalMs);
  }

  function handleOpenCurtains() {
    openCurtainsSmoothly();
  }

  function handleReopenFromFinale() {
    openCurtainsSmoothly();
  }

  function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void document.documentElement.requestFullscreen?.();
      }
    } catch {
      // Ignored
    }
  }

  function handleReplay() {
    setRestartKey((k) => k + 1);
    onRestart?.();
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!gift.shareCode || !reportReason.trim()) return;
    await reportGift(gift.shareCode, reportReason);
    setReportSent(true);
  }

  return (
    <div className={`relative ${isPreview ? 'min-h-full' : 'min-h-dvh'} overflow-x-hidden ${THEME_STYLES[gift.theme.style]}`}>
      {/* Aurora Ambient Orbs + Twinkling Starlight */}
      {gift.theme.accentParticles && !reduceMotion && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.22, 0.36, 0.22] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-[#ED185F]/25 blur-[90px]"
          />
          <motion.div
            animate={{ scale: [1.1, 0.95, 1.1], opacity: [0.18, 0.32, 0.18] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#D8B467]/20 blur-[100px]"
          />
          {[...Array(14)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full bg-[#F2DFB1]/60"
              style={{
                left: `${(i * 9 + 6) % 95}%`,
                top: `${(i * 15 + 10) % 90}%`,
              }}
              animate={{ y: [0, -14, 0], opacity: [0.25, 0.9, 0.25] }}
              transition={{ duration: 3.5 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
            />
          ))}
        </div>
      )}

      {/* Drifting Flower Petals ("Fhool") */}
      <FallingPetals enabled={gift.theme.accentParticles} />

      {/* Unique Entrance Gates: Velvet Curtains ONLY for Best Friend & Girlfriend/Boyfriend; custom themes for all other occasions */}
      {curtainOverlayMounted && (
        <div
          className={`${
            curtainPhase === 'open'
              ? `${isAnimatingCurtain ? 'pointer-events-auto' : 'pointer-events-none'} fixed inset-0 z-30`
              : 'relative z-30 min-h-[88dvh]'
          } flex flex-col items-center justify-center overflow-hidden px-4 py-10`}
        >
          {/* 1. Velvet Theater Curtains (ONLY for Friendship & Special Someone) */}
          {usesVelvetCurtains && (
            <>
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={curtainsParted ? { x: '-105%', skewY: 2 } : { x: '0%', skewY: 0 }}
                transition={{ duration: reduceMotion ? 0.1 : 1.15, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #3D071D 0px, #681034 18px, #2E0415 36px, #7A143E 54px)',
                }}
                className="pointer-events-none fixed inset-y-0 left-0 z-30 w-1/2 border-r-4 border-[#D8B467]/80 shadow-[12px_0_45px_rgba(0,0,0,0.7)]"
              />
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={curtainsParted ? { x: '105%', skewY: -2 } : { x: '0%', skewY: 0 }}
                transition={{ duration: reduceMotion ? 0.1 : 1.15, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #7A143E 0px, #2E0415 18px, #681034 36px, #3D071D 54px)',
                }}
                className="pointer-events-none fixed inset-y-0 right-0 z-30 w-1/2 border-l-4 border-[#D8B467]/80 shadow-[-12px_0_45px_rgba(0,0,0,0.7)]"
              />
              <motion.div
                aria-hidden="true"
                animate={{ opacity: curtainsParted ? 0.65 : 1 }}
                transition={{ duration: 0.6 }}
                className="pointer-events-none fixed inset-x-0 top-0 z-40 h-5 bg-gradient-to-b from-[#D8B467] via-[#A67F35] to-[#59102C] shadow-lg"
              />
            </>
          )}

          {/* 2. Royal Hinged Golden Mandap Doors (Wedding) */}
          {entranceVariant === 'wedding-doors' && (
            <div style={{ perspective: '1400px' }} className="pointer-events-none fixed inset-0 z-30 flex">
              <motion.div
                initial={false}
                animate={curtainsParted ? { rotateY: -98, opacity: 0.3 } : { rotateY: 0, opacity: 1 }}
                transition={{ duration: reduceMotion ? 0.1 : 1.15, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-1/2 border-r-4 border-[#D8B467] bg-gradient-to-br from-[#422B12] via-[#2C181C] to-[#1A0E16] shadow-2xl"
              />
              <motion.div
                initial={false}
                animate={curtainsParted ? { rotateY: 98, opacity: 0.3 } : { rotateY: 0, opacity: 1 }}
                transition={{ duration: reduceMotion ? 0.1 : 1.15, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'right center' }}
                className="h-full w-1/2 border-l-4 border-[#D8B467] bg-gradient-to-bl from-[#422B12] via-[#2C181C] to-[#1A0E16] shadow-2xl"
              />
            </div>
          )}

          {/* 3. Bespoke Silk / Starlight / Vault / Keepsake Book Reveal Backdrop (All Other Occasions) */}
          {!usesVelvetCurtains && entranceVariant !== 'wedding-doors' && (
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={
                curtainsParted
                  ? entranceVariant === 'keepsake-book'
                    ? { rotateY: -92, opacity: 0 }
                    : { scale: 1.08, opacity: 0 }
                  : { rotateY: 0, scale: 1, opacity: 1 }
              }
              transition={{ duration: reduceMotion ? 0.1 : 0.78, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className={`pointer-events-none fixed inset-0 z-30 bg-gradient-to-br ${copy.accentBg}`}
            >
              {entranceVariant === 'newyear-clock' && (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(216,180,103,0.34),transparent_62%)]" />
              )}
              {entranceVariant === 'birthday-confetti' && (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(237,24,95,0.28),transparent_60%)]" />
              )}
              {entranceVariant === 'arcade-vault' && (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(124,92,191,0.3),transparent_62%)]" />
              )}
              {entranceVariant === 'anniversary-locket' && (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(216,180,103,0.24),transparent_65%)]" />
              )}
            </motion.div>
          )}

          {/* Center Invitation / Cover Card */}
          {curtainPhase !== 'open' && !cardDismissed && (
            <div className="relative z-40 w-full max-w-md">
              <Tilt3DCard maxTilt={10}>
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.45 }}
                  className={`relative w-full rounded-3xl border-2 p-6 sm:p-9 text-center shadow-[0_32px_75px_-14px_rgba(0,0,0,0.75)] ${
                    entranceVariant === 'arcade-vault'
                      ? 'border-[#D8B467] bg-[#14172E] text-white'
                      : entranceVariant === 'birthday-confetti'
                        ? 'border-[#F2DFB1] bg-gradient-to-b from-[#FFFDF9] to-[#FFF0F6] text-[#181728]'
                        : 'border-[#D8B467]/65 bg-[#FFFDF9] text-[#181728]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="fm-washi-tape absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-sm"
                  />

                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em]">
                    <span
                      className={`rounded-full border px-3 py-0.5 ${
                        entranceVariant === 'arcade-vault'
                          ? 'border-[#F2DFB1]/45 text-[#F2DFB1]'
                          : 'border-[#ED185F]/35 text-[#ED185F]'
                      }`}
                    >
                      {curtainPhase === 'closed-finale' ? 'Kept Forever' : copy.pill}
                    </span>
                    <span className="fm-postage-stamp flex h-11 w-11 items-center justify-center rounded-md">
                      {entranceVariant === 'newyear-clock' ? (
                        <Clock className="h-5 w-5 text-[#D89B2B]" />
                      ) : entranceVariant === 'birthday-confetti' ? (
                        <PartyPopper className="h-5 w-5 text-[#ED185F]" />
                      ) : entranceVariant === 'wedding-doors' ? (
                        <Crown className="h-5 w-5 text-[#A67F35]" />
                      ) : entranceVariant === 'proposal-ring' ? (
                        <Gem className="h-5 w-5 text-[#ED185F]" />
                      ) : entranceVariant === 'anniversary-locket' ? (
                        <Sparkles className="h-5 w-5 text-[#A67F35]" />
                      ) : entranceVariant === 'apology-silk' ? (
                        <Feather className="h-5 w-5 text-[#5B3E96]" />
                      ) : entranceVariant === 'arcade-vault' ? (
                        <KeyRound className="h-5 w-5 text-[#F2DFB1]" />
                      ) : entranceVariant === 'keepsake-book' ? (
                        <BookOpen className="h-5 w-5 text-[#5B3E96]" />
                      ) : (
                        <Heart className="h-4 w-4 fill-[#ED185F] text-[#ED185F]" />
                      )}
                    </span>
                  </div>

                  {curtainPhase === 'opening-gate' ? (
                    <>
                      <p className="mt-5 text-xs font-bold uppercase tracking-[0.26em] text-[#ED185F]">
                        {meta.title}
                      </p>
                      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold">
                        For {gift.recipientName || 'Someone Special'}
                      </h1>
                      <p
                        className={`mt-2 font-handwriting text-2xl ${
                          entranceVariant === 'arcade-vault' ? 'text-[#F2DFB1]/90' : 'text-[#5E535D]'
                        }`}
                      >
                        Handcrafted with love by {gift.senderName || 'someone special'}
                      </p>

                      {gift.music.enabled && (
                        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FCEBF1] px-3.5 py-1 text-xs font-semibold text-[#ED185F]">
                          <Music2 className="h-3.5 w-3.5" />
                          Includes {gift.music.language} soundtrack
                        </p>
                      )}

                      <button
                        type="button"
                        disabled={isAnimatingCurtain}
                        onClick={handleOpenCurtains}
                        className="fm-cta-pink mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-bold text-white transition disabled:opacity-60"
                      >
                        {entranceVariant === 'birthday-confetti' ? (
                          <Gift className="h-4 w-4" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                        {copy.cta}
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="mt-5 text-xs font-bold uppercase tracking-[0.26em] text-[#ED185F]">
                        {copy.closedTitle}
                      </p>
                      <h2 className="mt-2 font-display text-4xl font-bold">
                        Forever in Your Heart
                      </h2>
                      <p
                        className={`mt-2 font-handwriting text-2xl ${
                          entranceVariant === 'arcade-vault' ? 'text-[#F2DFB1]/90' : 'text-[#5E535D]'
                        }`}
                      >
                        Thank you for opening {gift.senderName || 'this'} surprise, {gift.recipientName || 'special one'}.
                      </p>
                      <button
                        type="button"
                        disabled={isAnimatingCurtain}
                        onClick={handleReopenFromFinale}
                        className="fm-cta-pink mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white disabled:opacity-60"
                      >
                        <RotateCcw className="h-4 w-4" />
                        {copy.reopenCta}
                      </button>
                    </>
                  )}
                </motion.div>
              </Tilt3DCard>
            </div>
          )}
        </div>
      )}

      {/* Main Experience Stage Behind Opened Curtains */}
      {curtainPhase === 'open' && (
        <div key={restartKey} className="relative z-10 pb-24">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 pt-5 sm:px-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2DFB1]">
              Forever Moments · {meta.shortTitle}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {isFullscreen ? 'Exit' : 'Fullscreen'}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
              <button
                type="button"
                onClick={handleCloseCurtains}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F2DFB1]/45 bg-[#3D071D]/85 px-3.5 py-1.5 text-xs font-semibold text-[#F2DFB1] hover:bg-[#59102C]"
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
                {usesVelvetCurtains ? 'Close Curtains' : 'Back to Cover'}
              </button>
              {!isPreview && gift.shareCode && (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  aria-label="Report this gift"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1.5 text-xs text-white/65 hover:text-white"
                >
                  <Flag className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {children({ entered: true, restartKey, closeCurtains: handleCloseCurtains })}
        </div>
      )}

      <MusicPlayerBar
        music={gift.music}
        occasion={gift.occasion}
        curtainOpen={curtainPhase !== 'closed-finale'}
        onUserPlaybackChange={(playing) => {
          userStoppedMusicRef.current = !playing;
        }}
      />

      <ModalDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Content"
        subtitle="Help keep Forever Moments safe and respectful."
      >
        {reportSent ? (
          <p className="text-sm text-emerald-700">
            Thank you. This gift has been flagged for administrator review.
          </p>
        ) : (
          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div>
              <label htmlFor="report-reason" className="block text-sm font-medium text-[#181728]">
                Reason for reporting
              </label>
              <textarea
                id="report-reason"
                required
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Briefly describe the issue..."
                className="mt-1.5 w-full rounded-xl border border-[#181728]/20 px-3.5 py-2.5 text-sm text-[#181728]"
              />
            </div>
            <button type="submit" className="fm-cta-pink rounded-full px-5 py-2.5 text-sm font-bold text-white">
              Submit Report
            </button>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
