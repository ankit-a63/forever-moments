import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, PanelLeftClose, Sparkles } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { computeElapsedSince } from '@/utils/dates';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';
import { CupidArrowStage } from '@/templates/shared/CupidArrowStage';
import { ConstellationHeartStage } from '@/templates/shared/ConstellationHeartStage';
import { LoveJarStage } from '@/templates/shared/LoveJarStage';
import { ScratchRevealCard } from '@/templates/shared/ScratchRevealCard';
import { DateWheelStage } from '@/templates/shared/DateWheelStage';
import { VirtualHugButton } from '@/templates/shared/VirtualHugButton';

interface SpecialSomeoneExperienceProps {
  gift: GiftPayload;
  onCloseCurtains?: () => void;
  onFinaleViewed?: () => void;
}

/**
 * Pure Romantic Partner Experience (distinct from Birthday & Friendship):
 * Room 1: Custom Message Heart Arrow ("Tiir Dhanush") + Relationship Counter
 * Room 2: Star-Map Heart Constellation + Polaroid Gallery
 * Room 3: Digital Love Jar + Metallic Scratch-Off Voucher
 * Room 4: 3D Wax-Sealed Love Letter with Voice Narration
 * Room 5: Promise Contract ("SEALED WITH LOVE") + Virtual Hug + Treat Wheel + Close Curtains
 */
export function SpecialSomeoneExperience({ gift, onCloseCurtains, onFinaleViewed }: SpecialSomeoneExperienceProps) {
  const data = gift.specialSomeone ?? {
    relationshipType: 'Partner',
    firstMeetingDate: '2023-02-14',
    vibe: 'poetic' as const,
    arrowMessage: 'Straight to your heart — you mean everything to me ♥',
    reasons: ['Your warmth', 'Your laughter', 'Your kindness'],
    promises: ['Always listen', 'Always support you'],
    voiceNoteTranscript: '',
  };

  const [room, setRoom] = useState(0);
  const [checkedPromises, setCheckedPromises] = useState<Record<number, boolean>>({});
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    if (room !== 4 || !onFinaleViewed) return;
    const id = window.setTimeout(() => onFinaleViewed(), stamped ? 3000 : 8000);
    return () => window.clearTimeout(id);
  }, [room, stamped, onFinaleViewed]);

  const elapsed = computeElapsedSince(data.firstMeetingDate);
  const activePromises = data.promises.filter(Boolean);
  const allPromisesChecked =
    activePromises.length > 0 && activePromises.every((_, idx) => Boolean(checkedPromises[idx]));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {['Heart Arrow', 'Star Constellation', 'Love Jar & Foil', 'Sealed Letter', 'Promises'].map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setRoom(idx)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              room === idx
                ? 'bg-[#ED185F] text-white shadow'
                : 'border border-white/20 bg-white/10 text-white/85 hover:bg-white/20'
            }`}
          >
            Room {idx + 1}: {label}
          </button>
        ))}
      </div>

      {/* Room 1: Custom Message Heart Arrow + Relationship Counter */}
      {room === 0 && (
        <div className="space-y-6">
          <div className="mx-auto grid max-w-md grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-center text-white backdrop-blur-md">
            <div>
              <p className="font-display text-3xl font-bold text-[#F2DFB1]">{elapsed.years}</p>
              <p className="text-[11px] uppercase tracking-wider text-white/75">Years</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#F2DFB1]">{elapsed.months}</p>
              <p className="text-[11px] uppercase tracking-wider text-white/75">Months</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#F2DFB1]">{elapsed.totalDays}</p>
              <p className="text-[11px] uppercase tracking-wider text-white/75">Days</p>
            </div>
          </div>

          <CupidArrowStage
            recipientName={gift.recipientName || 'My Favorite Person'}
            headline={`For ${gift.recipientName || 'My Favorite Person'}`}
            subtext="Pull back or click the heart-tipped arrow (Tiir Dhanush) to reveal your special note."
            arrowHitMessage={data.arrowMessage || 'Straight to your heart ♥'}
            buttonLabel="Shoot Heart Arrow →"
            onHit={() => setRoom(1)}
          />
        </div>
      )}

      {/* Room 2: Heart Constellation Star-Map & Polaroids */}
      {room === 1 && (
        <div className="space-y-6">
          <ConstellationHeartStage reasons={data.reasons} recipientName={gift.recipientName} />

          {gift.photos.length > 0 && (
            <div className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-6 sm:p-8 text-white backdrop-blur-md shadow-2xl">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {gift.photos.map((p, idx) => (
                  <figure
                    key={p.id}
                    className={`relative rounded-xl bg-white p-3 text-[#181728] shadow-xl ${
                      idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                    }`}
                  >
                    <span aria-hidden="true" className="fm-washi-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm" />
                    <img src={p.url} alt={p.caption || 'Memory'} className="h-56 w-full rounded-lg object-cover" />
                    {p.caption && <figcaption className="mt-2 text-center font-handwriting text-xl">{p.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div className="text-center">
            <button type="button" onClick={() => setRoom(2)} className="fm-cta-pink rounded-full px-7 py-3 text-sm font-bold text-white">
              Next: Love Jar &amp; Secret Card →
            </button>
          </div>
        </div>
      )}

      {/* Room 3: Love Jar + Metallic Scratch Card */}
      {room === 2 && (
        <div className="space-y-6">
          <LoveJarStage notes={data.reasons} recipientName={gift.recipientName} />
          <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-8 text-center text-white backdrop-blur-xl shadow-2xl">
            <h3 className="mb-3 font-display text-2xl font-bold text-[#F2DFB1]">
              Scratch the Gold Foil for a Secret Note
            </h3>
            <ScratchRevealCard
              recipientName={gift.recipientName}
              secretText={data.arrowMessage || 'Valid for one unforgettable date night together!'}
            />
          </div>
          <div className="text-center">
            <button type="button" onClick={() => setRoom(3)} className="fm-cta-pink rounded-full px-7 py-3 text-sm font-bold text-white">
              Open Sealed Love Letter →
            </button>
          </div>
        </div>
      )}

      {/* Room 4: Wax-Sealed Envelope with Voice Narration */}
      {room === 3 && (
        <div className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-md shadow-2xl">
          <h2 className="mb-4 font-display text-3xl font-bold">A Sealed Letter for You</h2>
          <WaxSealedLetter
            recipientName={gift.recipientName}
            senderName={gift.senderName}
            letter={gift.letter}
            handwriting={gift.theme.handwritingFont}
            enableSpeech
            extraQuote={data.voiceNoteTranscript}
          />
          <button
            type="button"
            onClick={() => setRoom(4)}
            className="fm-cta-pink mt-7 rounded-full px-7 py-3 text-sm font-bold text-white"
          >
            Final Room: Promises &amp; Treat Wheel →
          </button>
        </div>
      )}

      {/* Room 5: Promise Contract + Virtual Hug + Date Wheel + Close Curtains */}
      {room === 4 && (
        <div className="space-y-6">
          <div className="relative rounded-3xl border-2 border-dashed border-[#D8B467]/60 bg-[#FFFDF9] p-7 sm:p-10 text-[#181728] shadow-2xl">
            <h2 className="text-center font-display text-3xl font-bold">Our Promises Contract</h2>
            <p className="mt-1 text-center text-sm text-[#5E535D]">
              Check every promise below to unlock the official seal.
            </p>

            <div className="mt-6 space-y-3">
              {activePromises.map((promise, idx) => {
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
                    <CheckCircle2 className={`h-5 w-5 shrink-0 ${checked ? 'text-emerald-600' : 'text-[#5E535D]/40'}`} />
                    <span className="font-handwriting text-2xl">{promise}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 text-center">
              <button
                type="button"
                disabled={!allPromisesChecked || stamped}
                onClick={() => {
                  setStamped(true);
                  confetti({ particleCount: 100, spread: 80 });
                }}
                className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold text-white disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                {stamped ? 'Sealed Forever!' : 'Make It Official'}
              </button>
            </div>

            {stamped && (
              <motion.div
                initial={{ scale: 1.8, opacity: 0, rotate: -18 }}
                animate={{ scale: 1, opacity: 1, rotate: -10 }}
                className="pointer-events-none mx-auto mt-6 w-fit rounded-xl border-4 border-[#ED185F] px-6 py-2 text-center font-display text-2xl font-extrabold uppercase tracking-widest text-[#ED185F]"
              >
                SEALED WITH LOVE
              </motion.div>
            )}
          </div>

          <DateWheelStage recipientName={gift.recipientName} />
          <VirtualHugButton senderName={gift.senderName} />

          {onCloseCurtains && (
            <div className="text-center">
              <button
                type="button"
                onClick={onCloseCurtains}
                className="inline-flex items-center gap-2 rounded-full border border-[#F2DFB1]/50 bg-[#3D071D] px-7 py-3 text-sm font-bold text-[#F2DFB1] shadow-lg transition hover:bg-[#59102C]"
              >
                <PanelLeftClose className="h-4 w-4" />
                Close Surprise &amp; Draw Curtains (Parda Lagayein)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
