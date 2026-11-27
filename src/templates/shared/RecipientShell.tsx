import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flag, Heart, Maximize2, Minimize2, Music2, PanelLeftClose, RotateCcw, Sparkles } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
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
    markFinaleViewed: () => void;
  }) => ReactNode;
}

const THEME_STYLES: Record<GiftPayload['theme']['style'], string> = {
  'midnight-velvet': 'fm-starry-plum text-[#FAF6F0]',
  'champagne-ivory': 'fm-starry-plum text-[#FAF6F0]',
  'rose-petal': 'bg-gradient-to-b from-[#2A1424] via-[#3A1931] to-[#1A0F1E] text-[#FAF6F0]',
  'violet-twilight': 'bg-gradient-to-b from-[#16122B] via-[#241942] to-[#151424] text-[#FAF6F0]',
  'emerald-garden': 'bg-gradient-to-b from-[#0E1E1B] via-[#132924] to-[#0B1021] text-[#FAF6F0]',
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
  const [restartKey, setRestartKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [autoCloseSecs, setAutoCloseSecs] = useState<number | null>(null);
  const finaleTriggeredRef = useRef(false);
  const openedAtRef = useRef<number>(0);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  const userStoppedMusicRef = useRef(false);
  const hasAutoStartedRef = useRef(false);

  const reduceMotion = useReducedMotion();
  const meta = OCCASION_MAP[gift.occasion];

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Ensure music stops cleanly if recipient navigates away or component unmounts
  useEffect(() => {
    return () => {
      audioEngine.stop(false);
    };
  }, []);

  const handleCloseCurtains = useCallback(() => {
    setAutoCloseSecs(null);
    setCurtainsParted(false);
    setCurtainPhase('closed-finale');
    audioEngine.stop(true);
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      }
    } catch {
      // Ignored
    }
  }, []);

  const markFinaleViewed = useCallback(() => {
    if (curtainPhase !== 'open' || finaleTriggeredRef.current) return;
    finaleTriggeredRef.current = true;
    setAutoCloseSecs(12);
  }, [curtainPhase]);

  useEffect(() => {
    if (autoCloseSecs === null || curtainPhase !== 'open') return;
    if (autoCloseSecs <= 0) {
      handleCloseCurtains();
      return;
    }
    const id = window.setTimeout(() => {
      setAutoCloseSecs((s) => (s !== null ? s - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [autoCloseSecs, curtainPhase, handleCloseCurtains]);

  // Auto-detect reaching the bottom end of scrollable experiences (Anniversary, Wedding, Apology, etc.)
  useEffect(() => {
    if (curtainPhase !== 'open' || !bottomSentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        const elapsedMs = Date.now() - openedAtRef.current;
        if (elapsedMs >= 4000) {
          markFinaleViewed();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(bottomSentinelRef.current);
    return () => observer.disconnect();
  }, [curtainPhase, markFinaleViewed]);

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

  function handleOpenCurtains() {
    finaleTriggeredRef.current = false;
    userStoppedMusicRef.current = false;
    hasAutoStartedRef.current = true;
    openedAtRef.current = Date.now();
    setAutoCloseSecs(null);
    setCurtainsParted(true);
    if (!isPreview && !document.fullscreenElement) {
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
    window.setTimeout(() => {
      setCurtainPhase('open');
    }, 650);
  }

  function handleReopenFromFinale() {
    finaleTriggeredRef.current = false;
    userStoppedMusicRef.current = false;
    hasAutoStartedRef.current = true;
    openedAtRef.current = Date.now();
    setAutoCloseSecs(null);
    setCurtainsParted(true);
    if (gift.music.enabled) {
      void audioEngine.unlockAndPlayGiftMusic(
        gift.music,
        gift.occasion,
        meta.mood,
        getMergedMusicCatalog(),
        { loop: true },
      );
    }
    window.setTimeout(() => setCurtainPhase('open'), 650);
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

  const showVelvetCurtains = curtainPhase !== 'open';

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

      {/* 3D Animated Velvet Stage Curtains ("Parda") */}
      {showVelvetCurtains && (
        <div className="relative z-30 flex min-h-[85dvh] flex-col items-center justify-center overflow-hidden px-4 py-10">
          {/* Left Velvet Curtain */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={curtainsParted ? { x: '-104%', skewY: 2 } : { x: '0%', skewY: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #3D071D 0px, #681034 18px, #2E0415 36px, #7A143E 54px)',
            }}
            className="pointer-events-none fixed inset-y-0 left-0 z-30 w-1/2 border-r-4 border-[#D8B467]/70 shadow-[12px_0_40px_rgba(0,0,0,0.65)]"
          />

          {/* Right Velvet Curtain */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={curtainsParted ? { x: '104%', skewY: -2 } : { x: '0%', skewY: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #7A143E 0px, #2E0415 18px, #681034 36px, #3D071D 54px)',
            }}
            className="pointer-events-none fixed inset-y-0 right-0 z-30 w-1/2 border-l-4 border-[#D8B467]/70 shadow-[-12px_0_40px_rgba(0,0,0,0.65)]"
          />

          {/* Top Golden Valance Pelmet */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 z-40 h-5 bg-gradient-to-b from-[#D8B467] via-[#A67F35] to-[#59102C] shadow-lg"
          />

          {/* Center Keepsake Card Over Curtains */}
          <div className="relative z-40 w-full max-w-md">
            <Tilt3DCard maxTilt={10}>
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65 }}
                className="relative w-full rounded-3xl border-2 border-[#D8B467]/65 bg-[#FFFDF9] p-6 sm:p-9 text-center text-[#181728] shadow-[0_32px_75px_-14px_rgba(0,0,0,0.75)]"
              >
                <span
                  aria-hidden="true"
                  className="fm-washi-tape absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-sm"
                />

                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E535D]">
                  <span className="rounded-full border border-[#ED185F]/35 px-3 py-0.5 text-[#ED185F]">
                    {curtainPhase === 'closed-finale' ? 'Kept Forever' : 'Private Keepsake'}
                  </span>
                  <span className="fm-postage-stamp flex h-11 w-11 items-center justify-center rounded-md">
                    <Heart className="h-4 w-4 fill-[#ED185F] text-[#ED185F]" />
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
                    <p className="mt-2 font-handwriting text-2xl text-[#5E535D]">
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
                      onClick={handleOpenCurtains}
                      className="fm-cta-pink mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-bold text-white transition"
                    >
                      <Sparkles className="h-4 w-4" />
                      Open the Curtains (Parda Kholo) →
                    </button>
                  </>
                ) : (
                  <>
                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.26em] text-[#ED185F]">
                      Curtains Closed
                    </p>
                    <h2 className="mt-2 font-display text-4xl font-bold">
                      Forever in Your Heart
                    </h2>
                    <p className="mt-2 font-handwriting text-2xl text-[#5E535D]">
                      Thank you for opening {gift.senderName || 'this'} surprise, {gift.recipientName || 'special one'}.
                    </p>
                    <button
                      type="button"
                      onClick={handleReopenFromFinale}
                      className="fm-cta-pink mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reopen Curtains Anytime
                    </button>
                  </>
                )}
              </motion.div>
            </Tilt3DCard>
          </div>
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
                Close Curtains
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

          {children({ entered: true, restartKey, closeCurtains: handleCloseCurtains, markFinaleViewed })}

          {/* Graceful Finale Auto-Close Curtain Banner + Bottom Scroll Sentinel */}
          {autoCloseSecs !== null && (
            <div className="mx-auto mt-8 max-w-xl px-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8B467]/55 bg-[#2A0614]/90 px-5 py-3.5 text-xs text-[#FAF6F0] shadow-xl backdrop-blur-md">
                <span>
                  Sab dekh liya? <strong className="text-[#F2DFB1]">{autoCloseSecs}s</strong> mein parda apne aap
                  band ho jayega aur music stop ho jayega.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoCloseSecs(null)}
                    className="rounded-full border border-white/25 px-3 py-1 font-semibold text-white hover:bg-white/15"
                  >
                    Keep Open
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseCurtains}
                    className="rounded-full bg-[#ED185F] px-3.5 py-1 font-bold text-white hover:brightness-110"
                  >
                    Close Now
                  </button>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomSentinelRef} aria-hidden="true" className="h-4 w-full" />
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
