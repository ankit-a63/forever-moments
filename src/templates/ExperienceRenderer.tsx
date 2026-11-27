import type { GiftPayload } from '@/types/gift';
import { RecipientShell } from './shared/RecipientShell';
import { BirthdayExperience } from './birthday/BirthdayExperience';
import { SpecialSomeoneExperience } from './special-someone/SpecialSomeoneExperience';
import { FriendshipMuseumExperience } from './friendship/FriendshipMuseumExperience';
import { AnniversaryExperience } from './anniversary/AnniversaryExperience';
import { ProposalExperience } from './proposal/ProposalExperience';
import { ApologyExperience } from './apology/ApologyExperience';
import { PhotoPuzzleCanvas } from './puzzle/PhotoPuzzleCanvas';
import { WeddingExperience } from './wedding/WeddingExperience';
import { AdditionalExperience } from './additional/AdditionalExperience';

interface ExperienceRendererProps {
  gift: GiftPayload;
  isPreview?: boolean;
}

export function ExperienceRenderer({ gift, isPreview = false }: ExperienceRendererProps) {
  return (
    <RecipientShell gift={gift} isPreview={isPreview}>
      {({ closeCurtains, markFinaleViewed }) => {
        switch (gift.occasion) {
          case 'birthday':
            return (
              <BirthdayExperience
                gift={gift}
                onCloseCurtains={closeCurtains}
                onFinaleViewed={markFinaleViewed}
              />
            );
          case 'special-someone':
            return (
              <SpecialSomeoneExperience
                gift={gift}
                onCloseCurtains={closeCurtains}
                onFinaleViewed={markFinaleViewed}
              />
            );
          case 'friendship':
            return (
              <FriendshipMuseumExperience
                gift={gift}
                onCloseCurtains={closeCurtains}
                onFinaleViewed={markFinaleViewed}
              />
            );
          case 'anniversary':
            return <AnniversaryExperience gift={gift} onCloseCurtains={closeCurtains} />;
          case 'proposal':
            return (
              <ProposalExperience
                gift={gift}
                onCloseCurtains={closeCurtains}
                onFinaleViewed={markFinaleViewed}
              />
            );
          case 'apology':
            return <ApologyExperience gift={gift} />;
          case 'puzzle':
            return (
              <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
                <div className="rounded-3xl border border-gold-brand/40 bg-white/95 p-6 sm:p-8 text-center text-navy-950 shadow-editorial">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-brand">
                    Interactive Photo Puzzle
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
                    For {gift.recipientName || 'You'}
                  </h2>
                  <p className="mb-6 mt-1 text-sm text-navy-800/75">
                    Solve the puzzle below to reveal {gift.senderName || 'a special'} hidden message.
                  </p>
                  <PhotoPuzzleCanvas
                    imageUrl={gift.photos[0]?.url}
                    difficulty={gift.puzzle?.difficulty ?? '3x3'}
                    secretMessage={gift.puzzle?.secretMessage || gift.letter || 'You completed the puzzle!'}
                  />
                </div>
              </div>
            );
          case 'wedding':
            return <WeddingExperience gift={gift} />;
          default:
            return <AdditionalExperience gift={gift} />;
        }
      }}
    </RecipientShell>
  );
}
