import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Compass,
  Gift,
  GraduationCap,
  Heart,
  HelpCircle,
  Plane,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { OCCASION_MAP } from '@/data/occasions';
import { formatReadableDate } from '@/utils/dates';
import { GiftBox3D } from '@/templates/shared/GiftBox3D';

interface AdditionalExperienceProps {
  gift: GiftPayload;
}

export function AdditionalExperience({ gift }: AdditionalExperienceProps) {
  const meta = OCCASION_MAP[gift.occasion];
  const extra = gift.additional ?? {
    subtitle: meta.tagline,
    highlightPoints: ['A meaningful keepsake crafted for you'],
    closingWish: 'With love and warm wishes.',
  };

  // Interactive states across the 9 specialized templates
  const [boxStage, setBoxStage] = useState(0); // virtual-gift-box
  const [pageIdx, setPageIdx] = useState(0); // memory-book
  const [quizIndex, setQuizIndex] = useState(0); // personal-quiz
  const [quizScore, setQuizScore] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Record<number, boolean>>({});
  const [celebrated, setCelebrated] = useState(false);

  // 1. Personal Memory Quiz
  if (gift.occasion === 'personal-quiz') {
    const questions = extra.quizQuestions ?? [];
    const current = questions[quizIndex];

    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-gold-brand/40 bg-white/95 p-8 text-navy-950 shadow-editorial">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-violet-brand">
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4" /> Personal Memory Quiz
            </span>
            <span>Score: {quizScore}/{questions.length}</span>
          </div>

          {!quizDone && current ? (
            <div className="mt-6">
              <p className="text-xs text-navy-800/65">Question {quizIndex + 1} of {questions.length}</p>
              <h2 className="mt-2 font-display text-3xl font-bold">{current.question}</h2>

              <div className="mt-5 space-y-3">
                {current.options.map((opt, idx) => {
                  const chosen = quizChoice === idx;
                  const isRight = idx === current.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={quizChoice !== null}
                      onClick={() => {
                        setQuizChoice(idx);
                        if (isRight) {
                          setQuizScore((s) => s + 1);
                          confetti({ particleCount: 30, spread: 50 });
                        }
                      }}
                      className={`w-full rounded-2xl border p-4 text-left text-sm font-medium transition ${
                        quizChoice === null
                          ? 'border-navy-950/15 bg-ivory hover:border-violet-brand'
                          : isRight
                            ? 'border-emerald-500 bg-emerald-50'
                            : chosen
                              ? 'border-rose-400 bg-rose-50'
                              : 'border-navy-950/10 bg-ivory opacity-60'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {quizChoice !== null && (
                <div className="mt-5 rounded-2xl bg-ivory p-4 text-sm">
                  <p className="font-semibold text-violet-brand">{current.funNote}</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (quizIndex + 1 < questions.length) {
                        setQuizIndex((i) => i + 1);
                        setQuizChoice(null);
                      } else {
                        setQuizDone(true);
                        confetti({ particleCount: 90, spread: 80 });
                      }
                    }}
                    className="mt-3 rounded-full bg-navy-950 px-6 py-2 text-xs font-semibold text-ivory"
                  >
                    {quizIndex + 1 < questions.length ? 'Next Question →' : 'See Final Reward →'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 text-center">
              <Trophy className="mx-auto h-12 w-12 text-gold-brand" />
              <h2 className="mt-3 font-display text-3xl font-bold">
                You Scored {quizScore} out of {questions.length}!
              </h2>
              <p className="mt-4 whitespace-pre-line font-handwriting text-2xl">{gift.letter}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Virtual Gift Box (3-layer unwrapping)
  if (gift.occasion === 'virtual-gift-box') {
    const tokens = extra.giftBoxItems ?? ['Warm Hugs Voucher', 'Coffee Date Pass', 'Endless Gratitude'];
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-gold-brand/40 bg-white/95 p-8 text-center text-navy-950 shadow-editorial">
          <Gift className="mx-auto h-12 w-12 text-violet-brand" />
          <h2 className="mt-3 font-display text-4xl font-bold">
            A Gift Box for {gift.recipientName || 'You'}
          </h2>
          {boxStage < 3 ? (
            <div className="mt-4">
              <p className="text-sm text-navy-800/75">
                Tap the 3D Gift Box to lift the lid and reveal your surprise tokens!
              </p>
              <GiftBox3D
                recipientName={gift.recipientName || 'You'}
                label="Open 3D Gift Box"
                onOpened={() => setBoxStage(3)}
              />
            </div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {tokens.map((tok, i) => (
                  <div key={i} className="rounded-2xl border border-gold-brand/40 bg-ivory p-4">
                    <Sparkles className="mx-auto h-5 w-5 text-gold-brand" />
                    <p className="mt-2 text-sm font-semibold">{tok}</p>
                  </div>
                ))}
              </div>
              {gift.letter && <p className="whitespace-pre-line font-handwriting text-2xl">{gift.letter}</p>}
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // 3. Memory Book Flipbook
  if (gift.occasion === 'memory-book') {
    const pages = gift.photos.length > 0
      ? gift.photos.map((p, idx) => ({ title: `Chapter ${idx + 1}`, image: p.url, body: p.caption }))
      : [{ title: 'Chapter 1', image: '', body: gift.letter || 'Every page holds a memory worth keeping.' }];
    const current = pages[pageIdx] ?? pages[0];

    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="fm-paper-texture rounded-3xl border border-gold-brand/45 p-8 text-navy-950 shadow-editorial">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-violet-brand">
            <span className="inline-flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> Memory Book</span>
            <span>Page {pageIdx + 1} / {pages.length}</span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold">{current.title}</h2>
          {current.image && (
            <img src={current.image} alt={current.title} className="mt-4 h-72 w-full rounded-2xl object-cover shadow-sm" />
          )}
          <p className="mt-5 font-handwriting text-2xl leading-relaxed">{current.body}</p>
          {pageIdx === pages.length - 1 && gift.letter && (
            <p className="mt-4 border-t border-navy-950/10 pt-4 text-sm leading-relaxed">{gift.letter}</p>
          )}
          <div className="mt-6 flex justify-between">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
              className="rounded-full border border-navy-950/15 px-5 py-2 text-xs font-semibold disabled:opacity-40"
            >
              ← Previous Page
            </button>
            <button
              type="button"
              disabled={pageIdx >= pages.length - 1}
              onClick={() => setPageIdx((i) => Math.min(pages.length - 1, i + 1))}
              className="rounded-full bg-navy-950 px-5 py-2 text-xs font-semibold text-ivory disabled:opacity-40"
            >
              Next Page →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Travel Memories Journal
  if (gift.occasion === 'travel-memories') {
    const stops = extra.travelStops ?? [];
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-3xl border border-gold-brand/40 bg-white/95 p-8 text-navy-950 shadow-editorial">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-violet-brand">
            <Plane className="h-4 w-4 text-gold-brand" /> Passport & Travel Journal
          </div>
          <h2 className="mt-2 text-center font-display text-4xl font-bold">
            Adventures With {gift.recipientName || 'You'}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {stops.map((stop, idx) => (
              <div key={stop.id} className="rounded-2xl border-2 border-dashed border-gold-brand/50 bg-ivory p-5">
                <div className="flex items-center justify-between text-xs font-bold text-violet-brand">
                  <span className="inline-flex items-center gap-1"><Compass className="h-3.5 w-3.5" /> STAMP #{idx + 1}</span>
                  <span>{formatReadableDate(stop.date)}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold">{stop.title}</h3>
                <p className="mt-1 text-sm text-navy-800/80">{stop.description}</p>
              </div>
            ))}
          </div>
          {gift.photos.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {gift.photos.map((p) => (
                <figure key={p.id} className="overflow-hidden rounded-2xl bg-ivory">
                  <img src={p.url} alt={p.caption || 'Travel memory'} className="h-56 w-full object-cover" />
                  {p.caption && <figcaption className="p-2.5 text-center text-xs">{p.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          {gift.letter && <p className="mt-6 text-center font-handwriting text-2xl">{gift.letter}</p>}
        </div>
      </div>
    );
  }

  // 5. Mother's Day, Father's Day, Graduation, Congratulations, Farewell
  const isMilestone = gift.occasion === 'graduation' || gift.occasion === 'congratulations';
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-3xl border border-gold-brand/40 bg-white/95 p-8 sm:p-10 text-center text-navy-950 shadow-editorial">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-brand/10 text-violet-brand">
          {isMilestone ? <GraduationCap className="h-6 w-6" /> : <Heart className="h-6 w-6 text-rose-brand fill-rose-brand" />}
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-brand">{meta.title}</p>
        <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold">
          For {gift.recipientName || 'Someone Special'}
        </h2>
        <p className="mt-2 text-sm text-navy-800/75">{extra.subtitle || meta.tagline}</p>

        {/* Interactive reveal cards */}
        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {extra.highlightPoints.filter(Boolean).map((point, idx) => {
            const open = Boolean(revealedCards[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setRevealedCards((r) => ({ ...r, [idx]: true }))}
                className={`min-h-[120px] rounded-2xl border p-4 text-center transition ${
                  open ? 'border-gold-brand bg-ivory' : 'border-violet-brand/25 bg-violet-brand/5 hover:bg-violet-brand/10'
                }`}
              >
                {!open ? (
                  <span className="text-xs font-semibold uppercase tracking-widest text-violet-brand">
                    Tap to Reveal Tribute #{idx + 1}
                  </span>
                ) : (
                  <p className="text-sm font-medium text-navy-950">{point}</p>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setCelebrated(true);
            confetti({ particleCount: 85, spread: 75 });
          }}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy-950 px-7 py-3 text-sm font-semibold text-ivory hover:bg-violet-brand"
        >
          <Sparkles className="h-4 w-4 text-gold-brand" />
          {celebrated ? 'Celebration Sent!' : isMilestone ? 'Toss Cap & Celebrate' : 'Send Warm Hug & Sparkles'}
        </button>

        {gift.photos.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gift.photos.map((p) => (
              <figure key={p.id} className="overflow-hidden rounded-2xl bg-ivory text-left">
                <img src={p.url} alt={p.caption || 'Memory'} className="h-56 w-full object-cover" />
                {p.caption && <figcaption className="p-3 text-center text-xs font-medium">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}

        <div className="fm-paper-texture mt-8 rounded-2xl border border-gold-brand/35 p-6 text-left">
          <p className="whitespace-pre-line font-handwriting text-2xl sm:text-3xl leading-relaxed">
            {gift.letter || extra.closingWish}
          </p>
          <p className="mt-4 font-display text-xl font-bold text-violet-brand">
            — {gift.senderName || 'With Love'}
          </p>
        </div>
      </div>
    </div>
  );
}
