import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles } from 'lucide-react';

interface LoveJarStageProps {
  notes: string[];
  recipientName?: string;
}

const SLIP_COLORS = ['#FCEBF1', '#FFF3D1', '#E8DDFB', '#FFE4DC', '#E2F5EA'];

/**
 * Interactive Digital Love & Wish Jar:
 * Tapping the glass mason jar pulls out & unfolds one handwritten memory slip at a time.
 */
export function LoveJarStage({ notes, recipientName }: LoveJarStageProps) {
  const cleanNotes = notes.filter(Boolean).length
    ? notes.filter(Boolean)
    : [
        'Open this whenever you need a reminder of how deeply you are appreciated.',
        'Your laugh turns ordinary days into my favorite memories.',
        'Thank you for every small moment of kindness you share effortlessly.',
        'Always remember: you are loved more than words fit on paper.',
      ];

  const [openedIdx, setOpenedIdx] = useState<number[]>([]);
  const [activeNote, setActiveNote] = useState<string | null>(null);

  function pullNote() {
    const remaining = cleanNotes
      .map((_, idx) => idx)
      .filter((idx) => !openedIdx.includes(idx));

    const pool = remaining.length > 0 ? remaining : cleanNotes.map((_, i) => i);
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    if (!openedIdx.includes(chosen)) {
      const nextOpened = [...openedIdx, chosen];
      setOpenedIdx(nextOpened);
      if (nextOpened.length === cleanNotes.length) {
        confetti({ particleCount: 70, spread: 70 });
      }
    }
    setActiveNote(cleanNotes[chosen]);
  }

  return (
    <div className="rounded-3xl border border-[#D8B467]/40 bg-white/10 p-6 sm:p-8 text-center text-white backdrop-blur-xl shadow-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#F2DFB1]">
        Digital Memory Jar · {openedIdx.length}/{cleanNotes.length} Opened
      </p>
      <h3 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
        Tap the Jar for a Love Note
      </h3>
      <p className="mt-1 text-xs sm:text-sm text-white/75">
        Every slip folded inside was written specially{recipientName ? ` for ${recipientName}` : ''}.
      </p>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
        {/* Glass Mason Jar */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.04, rotate: -2 }}
          whileTap={{ scale: 0.94, rotate: 3 }}
          onClick={pullNote}
          aria-label="Pull a folded note from the Love Jar"
          className="relative flex h-52 w-40 flex-col items-center justify-end rounded-b-3xl rounded-t-xl border-2 border-white/45 bg-gradient-to-b from-white/15 to-white/5 p-3 shadow-[inset_0_0_24px_rgba(255,255,255,0.2)] focus:outline-none"
        >
          {/* Metallic Jar Lid */}
          <span className="absolute -top-4 h-5 w-28 rounded-t-lg border border-[#F2DFB1]/60 bg-gradient-to-r from-[#A8823B] via-[#F2DFB1] to-[#A8823B] shadow" />
          <span className="absolute top-2 rounded-full bg-[#ED185F] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white shadow">
            Tap Me
          </span>

          {/* Folded Paper Slips Inside */}
          <div className="grid grid-cols-3 gap-1.5 pb-2">
            {cleanNotes.slice(0, 6).map((_, i) => (
              <span
                key={i}
                style={{ backgroundColor: SLIP_COLORS[i % SLIP_COLORS.length] }}
                className={`h-7 w-7 rounded-md shadow-sm transition ${
                  openedIdx.includes(i) ? 'opacity-35 scale-90' : 'rotate-6'
                }`}
              />
            ))}
          </div>
        </motion.button>

        {/* Unfolded Active Note */}
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait">
            {activeNote ? (
              <motion.div
                key={activeNote}
                initial={{ opacity: 0, scale: 0.88, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="fm-lined-paper rounded-2xl border border-[#D8B467]/50 p-5 text-left text-[#181728] shadow-xl"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#ED185F]">
                  <Heart className="h-3.5 w-3.5 fill-[#ED185F]" />
                  Unfolded Slip
                </div>
                <p className="mt-2 font-handwriting text-2xl leading-snug text-[#181728]">
                  “{activeNote}”
                </p>
              </motion.div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/25 p-6 text-xs text-white/70">
                <Sparkles className="mx-auto mb-2 h-5 w-5 text-[#F2DFB1]" />
                Click the glass jar to unfold your first surprise note!
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
