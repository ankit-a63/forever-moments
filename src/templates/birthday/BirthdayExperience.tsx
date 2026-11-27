import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { PanelLeftClose, PartyPopper, Sparkles } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { computeElapsedSince, formatReadableDate } from '@/utils/dates';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';
import { GiftBox3D } from '@/templates/shared/GiftBox3D';
import { Cake3DStage } from './Cake3DStage';
import { Tilt3DCard } from '@/components/Tilt3DCard';

interface BirthdayExperienceProps {
  gift: GiftPayload;
  onCloseCurtains?: () => void;
  onFinaleViewed?: () => void;
}

const BALLOON_GRADIENTS = [
  'radial-gradient(circle at 32% 28%, #ffb6cd, #ed185f 60%, #8b0e3a 100%)',
  'radial-gradient(circle at 32% 28%, #ffe5a3, #d89b2b 60%, #8c5f11 100%)',
  'radial-gradient(circle at 32% 28%, #dcc6ff, #6b3fa0 60%, #3d2163 100%)',
  'radial-gradient(circle at 32% 28%, #ffb3a1, #e44d3a 60%, #922417 100%)',
  'radial-gradient(circle at 32% 28%, #b3ecff, #2f80ed 60%, #154b96 100%)',
];

/**
 * Pure Birthday Celebration Experience:
 * 3D Gift Box -> 3D Tiered Cake & Candle Blow-Out -> 5 Wish Balloons -> Fairy-Light Polaroids -> Sealed Birthday Card.
 */
export function BirthdayExperience({ gift, onCloseCurtains, onFinaleViewed }: BirthdayExperienceProps) {
  const bday = gift.birthday ?? {
    age: '',
    birthdayDate: new Date().toISOString().slice(0, 10),
    cakeTheme: 'royal-chocolate' as const,
    cakeMessage: 'Make a wish!',
    balloonMessages: [
      'May every dream find its wings this year.',
      'Thank you for bringing warmth to every room.',
      'Here is to laughter that lasts past midnight.',
      'You deserve every quiet joy and grand adventure.',
      'Happy Birthday — always stay wonderfully you!',
    ] as [string, string, string, string, string],
  };

  const [step, setStep] = useState<'unbox' | 'cake' | 'balloons' | 'memories' | 'letter'>('unbox');
  const [popped, setPopped] = useState<boolean[]>([false, false, false, false, false]);

  useEffect(() => {
    if (step !== 'letter' || !onFinaleViewed) return;
    const id = window.setTimeout(() => onFinaleViewed(), 5000);
    return () => window.clearTimeout(id);
  }, [step, onFinaleViewed]);
  const [countdown, setCountdown] = useState(() => computeElapsedSince(`${bday.birthdayDate}T00:00:00`));

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeElapsedSince(`${bday.birthdayDate}T00:00:00`));
    }, 1000);
    return () => window.clearInterval(id);
  }, [bday.birthdayDate]);

  function handlePopBalloon(index: number) {
    setPopped((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    confetti({ particleCount: 38, spread: 60, origin: { y: 0.55 } });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Birthday Chapter Dock */}
      <div className="mx-auto mb-8 flex max-w-2xl flex-wrap justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 p-2 backdrop-blur-md">
        {(
          [
            ['unbox', '01 · 3D Gift Box'],
            ['cake', '02 · 3D Cake'],
            ['balloons', '03 · 5 Balloons'],
            ['memories', '04 · Polaroids'],
            ['letter', '05 · Birthday Card'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setStep(key)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              step === key
                ? 'bg-gradient-to-r from-[#ED185F] to-[#FF5874] text-white shadow-lg'
                : 'text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stage 1: 3D Isometric Gift Box */}
      {step === 'unbox' && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-8 sm:p-10 text-center text-white backdrop-blur-xl shadow-2xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#F2DFB1]">
            {formatReadableDate(bday.birthdayDate)}
            {bday.age ? ` · Turning ${bday.age}` : ''}
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold">
            Happy Birthday, {gift.recipientName || 'Star'}!
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/75">
            {countdown.isFuture
              ? `Countdown: ${countdown.totalDays}d ${countdown.hours}h ${countdown.minutes}m ${countdown.seconds}s`
              : 'Tap the 3D gift box below to lift the lid and begin.'}
          </p>

          <GiftBox3D
            recipientName={gift.recipientName || 'Star'}
            label="Tap 3D Gift Box to Unwrap"
            onOpened={() => setStep('cake')}
          />
        </motion.div>
      )}

      {/* Stage 2: Volumetric 3D Tiered Cake */}
      {step === 'cake' && (
        <Cake3DStage
          cakeTheme={bday.cakeTheme}
          cakeMessage={bday.cakeMessage}
          recipientName={gift.recipientName}
          onContinue={() => setStep('balloons')}
        />
      )}

      {/* Stage 3: 5 Floating Poppable Balloons */}
      {step === 'balloons' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-8 text-center text-white backdrop-blur-xl shadow-2xl"
        >
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Pop Every Floating Balloon</h2>
          <p className="mt-1 text-sm text-white/75">{popped.filter(Boolean).length} of 5 wishes revealed</p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bday.balloonMessages.map((msg, idx) => (
              <div
                key={idx}
                className="flex min-h-[175px] items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-4"
              >
                {!popped[idx] ? (
                  <motion.button
                    type="button"
                    animate={{ y: [-6, 6, -6], rotate: [-2.5, 2.5, -2.5] }}
                    transition={{ duration: 3 + idx * 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    whileHover={{ y: -12, scale: 1.09 }}
                    whileTap={{ scale: 0.85 }}
                    onClick={() => handlePopBalloon(idx)}
                    className="flex flex-col items-center focus:outline-none"
                  >
                    <span
                      className="relative flex h-24 w-20 items-center justify-center rounded-[50%_50%_50%_50%/60%_60%_40%_40%] text-xs font-bold text-white shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
                      style={{ background: BALLOON_GRADIENTS[idx % BALLOON_GRADIENTS.length] }}
                    >
                      <span className="absolute left-3.5 top-3.5 h-5 w-2.5 rotate-[-24deg] rounded-full bg-white/45 blur-[1px]" />
                      Wish #{idx + 1}
                    </span>
                    <span className="h-1.5 w-2.5 rounded-full bg-white/60" />
                    <span className="h-7 w-px bg-white/40" />
                  </motion.button>
                ) : (
                  <Tilt3DCard maxTilt={10} className="w-full">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0, rotateX: 16 }}
                      animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                      className="w-full rounded-xl border border-[#F2DFB1]/45 bg-white/10 p-4 text-center shadow-lg"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F2DFB1]">
                        Wish No. {idx + 1}
                      </p>
                      <p className="mt-2 font-handwriting text-2xl leading-snug text-white">{msg}</p>
                    </motion.div>
                  </Tilt3DCard>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setStep(gift.photos.length > 0 ? 'memories' : 'letter')}
            className="fm-cta-pink mt-7 rounded-full px-8 py-3 text-sm font-bold text-white"
          >
            Continue to {gift.photos.length > 0 ? 'Fairy-Light Gallery' : 'Birthday Card'} →
          </button>
        </motion.div>
      )}

      {/* Stage 4: Curved Fairy-Light Polaroid String */}
      {step === 'memories' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-8 text-white backdrop-blur-xl shadow-2xl"
        >
          <h2 className="text-center font-display text-3xl sm:text-4xl font-bold">Memories on Fairy Lights</h2>

          <svg viewBox="0 0 600 48" className="my-4 w-full overflow-visible" aria-hidden="true">
            <path d="M 10 12 Q 300 44 590 12" stroke="#F2DFB1" strokeOpacity="0.55" strokeWidth="2" fill="none" />
            {[60, 140, 220, 300, 380, 460, 540].map((cx, idx) => (
              <circle
                key={cx}
                cx={cx}
                cy={idx === 3 ? 28 : idx === 2 || idx === 4 ? 26 : idx === 1 || idx === 5 ? 21 : 16}
                r="5.5"
                fill={idx % 2 === 0 ? '#FDE68A' : '#FF8FAB'}
              />
            ))}
          </svg>

          {gift.photos.length === 0 ? (
            <p className="py-6 text-center text-sm text-white/75">
              No photos attached—continue straight to your sealed birthday letter!
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {gift.photos.map((photo, idx) => (
                <Tilt3DCard key={photo.id} maxTilt={9}>
                  <figure
                    className={`relative rounded-xl bg-white p-3 pb-4 text-[#181728] shadow-2xl ${
                      idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="fm-washi-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm"
                    />
                    <img src={photo.url} alt={photo.caption || 'Memory'} className="h-60 w-full rounded-lg object-cover" />
                    {photo.caption && (
                      <figcaption className="mt-2.5 text-center font-handwriting text-2xl">{photo.caption}</figcaption>
                    )}
                  </figure>
                </Tilt3DCard>
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setStep('letter')}
              className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white"
            >
              <PartyPopper className="h-4 w-4" />
              Open Your Birthday Letter →
            </button>
          </div>
        </motion.div>
      )}

      {/* Stage 5: Wax-Sealed Birthday Card + Close Curtains */}
      {step === 'letter' && (
        <div className="space-y-6 rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-xl shadow-2xl">
          <Sparkles className="mx-auto h-7 w-7 text-[#F2DFB1]" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold">One Last Birthday Note</h2>
          <WaxSealedLetter
            recipientName={gift.recipientName}
            senderName={gift.senderName}
            letter={gift.letter}
            handwriting={gift.theme.handwritingFont}
            sealLabel="Tap the wax seal to read your birthday card"
          />

          {onCloseCurtains && (
            <button
              type="button"
              onClick={onCloseCurtains}
              className="inline-flex items-center gap-2 rounded-full border border-[#F2DFB1]/50 bg-[#3D071D] px-7 py-3 text-sm font-bold text-[#F2DFB1] shadow-lg transition hover:bg-[#59102C]"
            >
              <PanelLeftClose className="h-4 w-4" />
              Close Surprise &amp; Draw Curtains (Parda Lagayein)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
