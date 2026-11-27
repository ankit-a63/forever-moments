import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, MailOpen, Volume2 } from 'lucide-react';

interface WaxSealedLetterProps {
  recipientName?: string;
  senderName?: string;
  letter: string;
  sealLabel?: string;
  handwriting?: boolean;
  enableSpeech?: boolean;
  extraQuote?: string;
  onOpened?: () => void;
}

/**
 * 3D Folding Wax-Sealed Envelope:
 * Breaking the wax seal swings the top triangular flap open in 3D space (-165deg),
 * sliding lined cream stationery up with typewriter-animated text.
 */
export function WaxSealedLetter({
  recipientName,
  senderName,
  letter,
  sealLabel = 'Tap the wax seal to open',
  handwriting = true,
  enableSpeech = false,
  extraQuote,
  onOpened,
}: WaxSealedLetterProps) {
  const [flapOpen, setFlapOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const fullText =
    letter.trim() ||
    'Every shared laugh, quiet conversation, and small memory with you means more than words can carry.';

  useEffect(() => {
    if (!opened) return;
    if (visibleChars >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setVisibleChars((c) => Math.min(fullText.length, c + 3));
    }, 18);
    return () => window.clearTimeout(timer);
  }, [opened, visibleChars, fullText]);

  function handleBreakSeal() {
    setFlapOpen(true);
    confetti({ particleCount: 55, spread: 65, origin: { y: 0.6 } });
    window.setTimeout(() => {
      setOpened(true);
      onOpened?.();
    }, 620);
  }

  function toggleSpeak() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(
      `Dear ${recipientName || 'friend'}. ${fullText} ${extraQuote || ''}`,
    );
    u.rate = 0.94;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }

  if (!opened) {
    return (
      <div className="flex flex-col items-center py-6 text-center" style={{ perspective: '1000px' }}>
        <div className="relative flex h-56 w-full max-w-sm flex-col items-center justify-end rounded-2xl border border-[#D8B467]/55 bg-gradient-to-b from-[#F5E8D3] to-[#EAD7BA] p-6 shadow-2xl">
          {/* Emerging stationery preview sheet */}
          <motion.div
            animate={flapOpen ? { y: -38, opacity: 1 } : { y: 6, opacity: 0.75 }}
            transition={{ duration: 0.55 }}
            className="absolute inset-x-6 top-6 h-24 rounded-t-xl border border-[#D8B467]/35 bg-[#FFFDF9] shadow-sm"
          />

          {/* 3D Hinged Top Envelope Flap */}
          <motion.div
            animate={flapOpen ? { rotateX: 165 } : { rotateX: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            }}
            className="absolute inset-x-0 top-0 z-10 h-32 rounded-t-2xl bg-gradient-to-b from-[#FFF3DF] to-[#EDD9BA] shadow-md"
          />

          <motion.button
            type="button"
            whileHover={{ scale: 1.09 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleBreakSeal}
            aria-label="Break wax seal to open letter"
            className="relative z-20 mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#B81D4D] to-[#ED185F] text-white shadow-[0_10px_24px_rgba(184,29,77,0.5)] ring-4 ring-[#F9E7D2]"
          >
            <Heart className="h-7 w-7 fill-[#F2DFB1] text-[#F2DFB1]" />
          </motion.button>
          <p className="relative z-20 font-handwriting text-2xl font-bold text-[#5E283A]">
            {flapOpen ? 'Opening your letter...' : sealLabel}
          </p>
        </div>
      </div>
    );
  }

  const finishedTyping = visibleChars >= fullText.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotateX: 8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="fm-lined-paper rounded-2xl border border-[#D8B467]/55 p-6 sm:p-9 text-left text-[#181728] shadow-editorial"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ED185F]/15 pb-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#ED185F]">
          <MailOpen className="h-4 w-4" />
          For {recipientName || 'You'}
        </span>

        <div className="flex items-center gap-2">
          {!finishedTyping && (
            <button
              type="button"
              onClick={() => setVisibleChars(fullText.length)}
              className="rounded-full border border-[#181728]/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#5E535D]"
            >
              Show full letter
            </button>
          )}
          {enableSpeech && 'speechSynthesis' in window && (
            <button
              type="button"
              onClick={toggleSpeak}
              className="inline-flex items-center gap-1 rounded-full border border-[#ED185F]/30 bg-white px-3 py-1 text-xs font-semibold text-[#ED185F]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {speaking ? 'Stop Voice' : 'Listen'}
            </button>
          )}
        </div>
      </div>

      <p
        className={`mt-5 whitespace-pre-line leading-[34px] ${
          handwriting ? 'font-handwriting text-2xl sm:text-3xl' : 'text-base sm:text-lg'
        }`}
      >
        {fullText.slice(0, visibleChars)}
        {!finishedTyping && <span className="inline-block h-5 w-0.5 animate-pulse bg-[#ED185F]" />}
      </p>

      {extraQuote && (
        <p className="mt-5 rounded-xl border border-dashed border-[#ED185F]/30 bg-white/80 p-3.5 text-sm italic text-[#5E535D]">
          “{extraQuote}”
        </p>
      )}

      <p className="mt-6 font-handwriting text-3xl font-bold text-[#ED185F]">
        — {senderName || 'Always'}
      </p>
    </motion.div>
  );
}
