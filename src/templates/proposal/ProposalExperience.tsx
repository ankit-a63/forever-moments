import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Clock, Heart, Sparkles } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { CupidArrowStage } from '@/templates/shared/CupidArrowStage';

interface ProposalExperienceProps {
  gift: GiftPayload;
  onCloseCurtains?: () => void;
  onFinaleViewed?: () => void;
}

export function ProposalExperience({ gift, onCloseCurtains, onFinaleViewed }: ProposalExperienceProps) {
  const data = gift.proposal ?? {
    relationshipType: 'Soulmate',
    arrowMessage: 'My heart chose you long ago ♥',
    proposalQuestion: 'Will you keep writing every tomorrow with me?',
    playfulPrompt: 'No rush... just listening to my heart.',
    finalMessage: 'Thank you for making my world brighter.',
  };

  const [stage, setStage] = useState<'arrow' | 'buildup' | 'question' | 'yes' | 'later'>('arrow');

  useEffect(() => {
    if ((stage !== 'yes' && stage !== 'later') || !onFinaleViewed) return;
    const id = window.setTimeout(() => onFinaleViewed(), 5000);
    return () => window.clearTimeout(id);
  }, [stage, onFinaleViewed]);

  function handleYes() {
    setStage('yes');
    confetti({ particleCount: 130, spread: 95, origin: { y: 0.55 } });
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {stage === 'arrow' && (
        <CupidArrowStage
          recipientName={gift.recipientName}
          headline="Aim Straight for My Heart"
          subtext="Click or pull back the heart arrow to begin your surprise."
          arrowHitMessage={data.arrowMessage || 'My heart chose you ♥'}
          buttonLabel="Shoot Heart Arrow →"
          onHit={() => setStage('buildup')}
        />
      )}

      {stage === 'buildup' && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-gold-brand/40 bg-white/95 p-8 sm:p-12 text-center text-navy-950 shadow-editorial"
        >
          <Heart className="mx-auto h-12 w-12 text-rose-brand fill-rose-brand" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-violet-brand">
            From {gift.senderName || 'Someone'} to {gift.recipientName || 'You'}
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold">Before I Ask You Something…</h2>
          <p className="mx-auto mt-4 max-w-lg whitespace-pre-line text-base leading-relaxed text-navy-800/85">
            {gift.letter ||
              'Every quiet moment we have shared has led me to ask the simplest, truest question in my heart.'}
          </p>

          {gift.photos.length > 0 && (
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {gift.photos.map((photo) => (
                <figure key={photo.id} className="overflow-hidden rounded-2xl border border-navy-950/10 bg-ivory">
                  <img src={photo.url} alt={photo.caption || 'Memory'} className="h-52 w-full object-cover" />
                  {photo.caption && <figcaption className="p-2.5 text-xs font-medium">{photo.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setStage('question')}
            className="mt-8 rounded-full bg-gradient-to-r from-violet-brand to-rose-brand px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            Reveal the Question →
          </button>
        </motion.div>
      )}

      {stage === 'question' && (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-3xl border border-gold-brand/45 bg-navy-950 p-8 sm:p-12 text-center text-ivory shadow-editorial"
        >
          <Sparkles className="mx-auto h-10 w-10 text-gold-brand" />
          <p className="mt-3 text-xs uppercase tracking-[0.24em] text-rose-soft">{data.playfulPrompt}</p>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl font-bold leading-tight text-gold-soft">
            {data.proposalQuestion}
          </h2>

          <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
            <button
              type="button"
              onClick={handleYes}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-brand to-gold-brand px-9 py-4 text-base font-bold text-navy-950 shadow-lg transition hover:scale-105"
            >
              <Heart className="h-5 w-5 fill-navy-950" />
              Yes, With All My Heart
            </button>
            <button
              type="button"
              onClick={() => setStage('later')}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-4 text-sm font-semibold text-ivory transition hover:bg-white/20"
            >
              <Clock className="h-4 w-4" />
              Maybe Later / Let’s Talk
            </button>
          </div>
        </motion.div>
      )}

      {stage === 'yes' && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-3xl border border-gold-brand/45 bg-white p-10 text-center text-navy-950 shadow-editorial"
        >
          <Heart className="mx-auto h-14 w-14 text-rose-brand fill-rose-brand" />
          <h2 className="mt-4 font-display text-4xl font-bold">You Made This Moment Forever!</h2>
          <p className="mx-auto mt-3 max-w-md text-base text-navy-800/80">{data.finalMessage}</p>
          <p className="mt-6 font-handwriting text-3xl text-violet-brand">
            — {gift.senderName || 'Yours'}
          </p>
          {onCloseCurtains && (
            <button
              type="button"
              onClick={onCloseCurtains}
              className="mt-6 rounded-full bg-[#3D071D] px-6 py-2.5 text-xs font-bold text-[#F2DFB1] hover:bg-[#59102C]"
            >
              Close Curtains (Parda Lagayein)
            </button>
          )}
        </motion.div>
      )}

      {stage === 'later' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-3xl border border-gold-brand/40 bg-white p-9 text-center text-navy-950 shadow-editorial"
        >
          <h2 className="font-display text-3xl font-bold">Thank You for Being Honest</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-navy-800/80">
            Real care always respects your pace and space. Whenever you feel ready to talk, I am right here.
          </p>
        </motion.div>
      )}
    </div>
  );
}
