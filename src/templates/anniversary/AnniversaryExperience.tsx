import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CalendarHeart, Gem, Heart } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { computeElapsedSince, formatReadableDate } from '@/utils/dates';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';
import { CupidArrowStage } from '@/templates/shared/CupidArrowStage';
import { ConstellationHeartStage } from '@/templates/shared/ConstellationHeartStage';
import { SkyLanternStage } from '@/templates/shared/SkyLanternStage';
import { DateWheelStage } from '@/templates/shared/DateWheelStage';
import { VirtualHugButton } from '@/templates/shared/VirtualHugButton';

interface AnniversaryExperienceProps {
  gift: GiftPayload;
  onCloseCurtains?: () => void;
}

export function AnniversaryExperience({ gift, onCloseCurtains }: AnniversaryExperienceProps) {
  const data = gift.anniversary ?? {
    anniversaryDate: new Date().toISOString().slice(0, 10),
    firstMeetingDate: '2021-11-26',
    milestones: [],
    reasons: ['Your warmth', 'Your laughter', 'Your love'],
    nextAnniversaryNote: 'May every year ahead be even brighter.',
  };

  const [elapsed, setElapsed] = useState(() => computeElapsedSince(data.firstMeetingDate));
  const [ringOpened, setRingOpened] = useState(false);
  const [arrowHit, setArrowHit] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(computeElapsedSince(data.firstMeetingDate));
    }, 1000);
    return () => window.clearInterval(id);
  }, [data.firstMeetingDate]);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      {/* Hero + Live Counter */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-8 sm:p-10 text-center text-white backdrop-blur-md shadow-2xl"
      >
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#F2DFB1]">
          <CalendarHeart className="h-4 w-4" />
          Anniversary · {formatReadableDate(data.anniversaryDate)}
        </p>
        <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold">
          {gift.recipientName || 'My Love'} &amp; {gift.senderName || 'Me'}
        </h2>
        <p className="mt-2 text-sm text-white/75">
          Counting every heartbeat since {formatReadableDate(data.firstMeetingDate)}
        </p>

        <div className="mx-auto mt-7 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Years', elapsed.years],
            ['Days', elapsed.totalDays],
            ['Hours', elapsed.hours],
            ['Seconds', elapsed.seconds],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-2xl border border-[#F2DFB1]/30 bg-white/10 p-4">
              <p className="font-display text-3xl font-bold text-[#F2DFB1]">{val}</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">{label}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Golden Milestones Timeline */}
      {data.milestones.length > 0 && (
        <section className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-6 sm:p-8 text-white backdrop-blur-md shadow-2xl">
          <h3 className="text-center font-display text-3xl font-bold">Our Golden Timeline</h3>
          <div className="mt-6 space-y-4 border-l-2 border-[#D8B467]/60 pl-5">
            {data.milestones.map((m) => (
              <div key={m.id} className="relative rounded-2xl border border-white/15 bg-white/10 p-4">
                <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full bg-[#F2DFB1] ring-4 ring-[#2A1424]" />
                <p className="text-xs font-bold uppercase tracking-wider text-[#F2DFB1]">
                  {formatReadableDate(m.date)}
                </p>
                <h4 className="mt-1 font-display text-2xl font-bold">{m.title}</h4>
                <p className="mt-1 text-sm text-white/80">{m.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Polaroid Memories + Reasons */}
      {(gift.photos.length > 0 || data.reasons.length > 0) && (
        <section className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-6 sm:p-8 text-white backdrop-blur-md shadow-2xl">
          {data.reasons.filter(Boolean).length > 0 && (
            <div className="mb-8">
              <h3 className="text-center font-display text-3xl font-bold">Reasons My Heart Chooses You</h3>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {data.reasons.filter(Boolean).map((reason, idx) => (
                  <div key={idx} className="rounded-2xl border border-[#F2DFB1]/25 bg-white/10 p-4 text-center">
                    <Heart className="mx-auto h-4 w-4 fill-[#ED185F] text-[#ED185F]" />
                    <p className="mt-2 font-handwriting text-2xl">{reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {gift.photos.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {gift.photos.map((photo, idx) => (
                <figure
                  key={photo.id}
                  className={`relative rounded-xl bg-white p-3 text-[#181728] shadow-xl ${
                    idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                  }`}
                >
                  <span aria-hidden="true" className="fm-washi-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm" />
                  <img src={photo.url} alt={photo.caption || 'Anniversary memory'} className="h-60 w-full rounded-lg object-cover" />
                  {photo.caption && (
                    <figcaption className="mt-2 text-center font-handwriting text-xl">{photo.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Interactive Heart Arrow + Velvet Ring Box Reveal */}
      {!arrowHit ? (
        <CupidArrowStage
          recipientName={gift.recipientName}
          headline="Unlock Our Keepsake Ring Box"
          subtext="Click or pull back the heart arrow to open our anniversary velvet box."
          arrowHitMessage={data.arrowMessage || 'Every year with you feels golden ♥'}
          buttonLabel="Shoot Heart Arrow to Unlock"
          onHit={() => setArrowHit(true)}
        />
      ) : (
        <section className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-8 text-center text-white backdrop-blur-md shadow-2xl">
          <h3 className="font-display text-3xl font-bold text-[#F2DFB1]">A Keepsake Symbol</h3>
          {!ringOpened ? (
            <button
              type="button"
              onClick={() => {
                setRingOpened(true);
                confetti({ particleCount: 90, spread: 75 });
              }}
              className="mx-auto mt-6 flex flex-col items-center gap-2 rounded-2xl border border-[#F2DFB1]/40 bg-white/10 px-8 py-6 transition hover:bg-white/20"
            >
              <Gem className="h-10 w-10 text-[#F2DFB1]" />
              <span className="text-sm font-bold">Tap to Open Velvet Keepsake Box</span>
            </button>
          ) : (
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#F2DFB1] bg-[#F2DFB1]/15 shadow-glow">
                <Gem className="h-11 w-11 text-[#F2DFB1]" />
              </div>
              <p className="mt-4 font-display text-2xl text-[#F2DFB1]">Happy Anniversary, Forever &amp; Always</p>
            </motion.div>
          )}
        </section>
      )}

      {/* Wax-Sealed Love Letter + Sky Lantern */}
      <section className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-9 text-center text-white backdrop-blur-md shadow-2xl">
        <h3 className="mb-4 font-display text-3xl font-bold">Sealed Love Letter</h3>
        <WaxSealedLetter
          recipientName={gift.recipientName}
          senderName={gift.senderName}
          letter={gift.letter}
          handwriting={gift.theme.handwritingFont}
          extraQuote={data.nextAnniversaryNote}
        />
      </section>

      <ConstellationHeartStage reasons={data.reasons} recipientName={gift.recipientName} />

      <DateWheelStage recipientName={gift.recipientName} />

      <VirtualHugButton senderName={gift.senderName} />

      <SkyLanternStage recipientName={gift.recipientName} senderName={gift.senderName} />

      {onCloseCurtains && (
        <div className="text-center">
          <button
            type="button"
            onClick={onCloseCurtains}
            className="rounded-full border border-[#F2DFB1]/50 bg-[#3D071D] px-7 py-3 text-sm font-bold text-[#F2DFB1] shadow-lg transition hover:bg-[#59102C]"
          >
            Close Surprise &amp; Draw Curtains (Parda Lagayein)
          </button>
        </div>
      )}
    </div>
  );
}
