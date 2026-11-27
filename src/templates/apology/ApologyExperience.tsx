import { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartHandshake, MessageCircleHeart } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';

interface ApologyExperienceProps {
  gift: GiftPayload;
}

export function ApologyExperience({ gift }: ApologyExperienceProps) {
  const data = gift.apology ?? {
    personalQuestion: 'Can we talk gently when you feel ready?',
    closingPromise: 'Your feelings matter more to me than winning any argument.',
  };

  const [opened, setOpened] = useState(false);
  const [reply, setReply] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl space-y-7 px-4 py-8 sm:px-6">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-7 sm:p-10 text-center text-white backdrop-blur-md shadow-2xl"
      >
        <HeartHandshake className="mx-auto h-11 w-11 text-[#F2DFB1]" />
        <h2 className="mt-3 font-display text-4xl font-bold">
          I’m Truly Sorry, {gift.recipientName || 'Friend'}
        </h2>
        <p className="mb-5 mt-2 text-sm text-white/75">
          No pressure, no excuses—just an honest letter from {gift.senderName || 'me'}.
        </p>

        <WaxSealedLetter
          recipientName={gift.recipientName}
          senderName={gift.senderName}
          letter={
            gift.letter ||
            'I know I hurt you, and I take full responsibility for my words and actions. I am genuinely sorry.'
          }
          handwriting={gift.theme.handwritingFont}
          extraQuote={data.closingPromise}
          sealLabel="Tap the wax seal when you’re ready to read"
          onOpened={() => setOpened(true)}
        />
      </motion.section>

      {opened && gift.photos.length > 0 && (
        <section className="rounded-3xl border border-[#D8B467]/30 bg-white/10 p-6 text-white backdrop-blur-md shadow-2xl">
          <h3 className="text-center font-display text-2xl font-bold">Moments I Still Treasure</h3>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {gift.photos.map((p, idx) => (
              <figure
                key={p.id}
                className={`relative rounded-xl bg-white p-3 text-[#181728] shadow-xl ${
                  idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                }`}
              >
                <span aria-hidden="true" className="fm-washi-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm" />
                <img src={p.url} alt={p.caption || 'Memory'} className="h-52 w-full rounded-lg object-cover" />
                {p.caption && <figcaption className="mt-2 text-center font-handwriting text-xl">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {opened && (
        <section className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-7 text-center text-white backdrop-blur-md shadow-2xl">
          <MessageCircleHeart className="mx-auto h-7 w-7 text-[#F2DFB1]" />
          <p className="mt-2 font-display text-2xl font-bold">{data.personalQuestion}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {[
              'Thank you for apologizing. Let’s talk soon.',
              'I appreciate this. Give me a little time.',
              'Apology accepted — let’s start fresh.',
            ].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setReply(option)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                  reply === option
                    ? 'bg-[#ED185F] text-white'
                    : 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          {reply && (
            <p className="mt-4 text-xs font-medium text-[#F2DFB1]">
              Your response (“{reply}”) is ready to share back directly with {gift.senderName || 'them'}.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
