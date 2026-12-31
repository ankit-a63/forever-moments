import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, Wind } from 'lucide-react';

interface CoupleJhulaSceneProps {
  recipientName?: string;
  senderName?: string;
  targetYear?: string;
}

const SWING_LEVELS = [
  { label: 'Gentle Moonlight Sway', deg: 5.5, duration: 4.2 },
  { label: 'Breezy Midnight Swing', deg: 9.5, duration: 3.1 },
  { label: 'Starlight Joy Ride ✨', deg: 13.5, duration: 2.35 },
] as const;

export function CoupleJhulaScene({
  recipientName,
  senderName,
  targetYear = '2027',
}: CoupleJhulaSceneProps) {
  const reduceMotion = useReducedMotion();
  const [swingIdx, setSwingIdx] = useState(0);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [hugActive, setHugActive] = useState(false);

  const partnerA = senderName?.trim() || 'Me';
  const partnerB = recipientName?.trim() || 'My Love';

  const dialogues = [
    { speaker: partnerA, line: `${targetYear} mein bhi aise hi saath jhoolna hai ♥` },
    { speaker: partnerB, line: `Bas tum paas raho, har raat chandni lagegi ✨` },
    { speaker: partnerA, line: `Chaand bhi dekh raha hai — you are my favorite view 🌙` },
    { speaker: `${partnerA} & ${partnerB}`, line: `Hand in hand into ${targetYear}, forever! 💫` },
  ];

  const currentSwing = SWING_LEVELS[swingIdx];
  const currentDialogue = dialogues[dialogueIdx % dialogues.length];

  function triggerConfetti(colors: string[], count = 45) {
    try {
      confetti({ particleCount: count, spread: 75, origin: { y: 0.52 }, colors });
    } catch {
      // Ignore if confetti canvas is restricted
    }
  }

  function handlePushJhula() {
    setSwingIdx((prev) => (prev + 1) % SWING_LEVELS.length);
    setDialogueIdx((prev) => (prev + 1) % dialogues.length);
    triggerConfetti(['#ED185F', '#FF8FAB', '#F2DFB1'], 40);
  }

  function handleWarmHug() {
    setHugActive(true);
    setDialogueIdx(3);
    triggerConfetti(['#ED185F', '#FF8FAB', '#FFFFFF'], 70);
    window.setTimeout(() => setHugActive(false), 2400);
  }

  return (
    <div className="mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-[#FF8FAB]/40 bg-[radial-gradient(circle_at_50%_15%,#3B1035_0%,#1C0B26_55%,#0E0718_100%)] p-4 sm:p-6 text-white shadow-2xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-left">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2DFB1]/35 bg-[#F2DFB1]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2DFB1]">
          <Sparkles className="h-3 w-3 text-[#FF8FAB]" />
          Moonlit {targetYear} Jhula
        </span>
        <span className="text-[11px] font-semibold text-[#FF8FAB]">{currentSwing.label}</span>
      </div>

      {/* Responsive Animated Scene Container */}
      <div className="relative mx-auto w-full overflow-hidden rounded-2xl border border-white/10 bg-[#12081E]/75">
        {/* Live Romantic Dialogue Bubble */}
        <motion.div
          key={dialogueIdx}
          initial={reduceMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 mx-auto mt-3 max-w-[90%] rounded-2xl border border-[#F2DFB1]/35 bg-white/10 px-3.5 py-2 text-center backdrop-blur-md"
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
            {currentDialogue.speaker} says
          </p>
          <p className="mt-0.5 font-handwriting text-lg sm:text-xl leading-snug text-white">
            “{currentDialogue.line}”
          </p>
        </motion.div>

        <svg
          viewBox="0 0 380 285"
          className="mx-auto block h-auto w-full max-w-[440px] select-none"
          role="img"
          aria-label={`Animated romantic couple sitting together on a moonlit swing for ${targetYear}`}
        >
          <defs>
            <radialGradient id="fmMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
              <stop offset="55%" stopColor="#F2DFB1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F2DFB1" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="fmBranchWood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3B2318" />
              <stop offset="50%" stopColor="#5C3828" />
              <stop offset="100%" stopColor="#2B1810" />
            </linearGradient>
            <linearGradient id="fmSeatWood" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6D412A" />
              <stop offset="50%" stopColor="#9B6241" />
              <stop offset="100%" stopColor="#5A3320" />
            </linearGradient>
            <linearGradient id="fmGirlDress" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5E8E" />
              <stop offset="100%" stopColor="#B8134B" />
            </linearGradient>
            <linearGradient id="fmBoyJacket" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#363B74" />
              <stop offset="100%" stopColor="#1B1E42" />
            </linearGradient>
          </defs>

          {/* Twinkling Night Stars */}
          {[
            [36, 38, 1.8],
            [78, 22, 1.3],
            [128, 50, 1.6],
            [248, 42, 1.5],
            [342, 34, 2.0],
            [316, 108, 1.4],
            [52, 118, 1.5],
            [92, 82, 1.2],
            [274, 92, 1.7],
          ].map(([cx, cy, r], i) => (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="#FFF4D2"
              animate={reduceMotion ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.9, 1.2, 0.9] }}
              transition={{ duration: 2.2 + (i % 3) * 0.7, repeat: Infinity, delay: i * 0.25 }}
            />
          ))}

          {/* Glowing Full Moon Behind */}
          <circle cx="305" cy="64" r="46" fill="url(#fmMoonGlow)" opacity="0.55" />
          <circle cx="305" cy="64" r="24" fill="#FFF6D6" />
          <circle cx="313" cy="58" r="19" fill="#FFFDF5" opacity="0.4" />

          {/* Floating Golden Fireflies ("Jugnu") */}
          {[
            [55, 195],
            [95, 165],
            [295, 185],
            [334, 155],
            [190, 245],
          ].map(([fx, fy], idx) => (
            <motion.circle
              key={idx}
              cx={fx}
              cy={fy}
              r={2.5}
              fill="#FDE68A"
              animate={
                reduceMotion
                  ? undefined
                  : {
                      cy: [fy, fy - 12, fy + 4, fy],
                      cx: [fx, fx + (idx % 2 === 0 ? 8 : -8), fx],
                      opacity: [0.3, 1, 0.4, 0.3],
                    }
              }
              transition={{ duration: 3.4 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          {/* Top Blossom Branch & Fairy Lights */}
          <path
            d="M 10 20 Q 115 4, 190 14 Q 270 24, 370 10"
            stroke="url(#fmBranchWood)"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 28 24 Q 115 36, 190 22 Q 268 12, 355 24"
            stroke="#D8B467"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            fill="none"
            opacity="0.7"
          />
          {[46, 94, 146, 232, 286, 336].map((lx, i) => (
            <g key={lx}>
              <circle cx={lx} cy={i % 2 === 0 ? 23 : 19} r="4.2" fill="#FDE68A" opacity="0.95" />
              <circle cx={lx} cy={i % 2 === 0 ? 23 : 19} r="8" fill="#FDE68A" opacity="0.25" />
            </g>
          ))}

          {/* Hanging Swinging Jhula Pivot Group */}
          <motion.g
            style={{ originX: '190px', originY: '14px' }}
            animate={
              reduceMotion
                ? undefined
                : {
                    rotate: [-currentSwing.deg, currentSwing.deg, -currentSwing.deg],
                  }
            }
            transition={{
              duration: currentSwing.duration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* Left & Right Golden Chains */}
            <line x1="120" y1="14" x2="112" y2="212" stroke="#F2DFB1" strokeWidth="3.2" strokeDasharray="6 3" />
            <line x1="260" y1="14" x2="268" y2="212" stroke="#F2DFB1" strokeWidth="3.2" strokeDasharray="6 3" />

            {/* Flower Garlands Twined Along Chains */}
            {[55, 92, 132, 172].map((fy, i) => (
              <g key={fy}>
                <circle cx={119 - i * 1.6} cy={fy} r="4.5" fill={i % 2 === 0 ? '#FF8FAB' : '#ED185F'} />
                <circle cx={261 + i * 1.6} cy={fy} r="4.5" fill={i % 2 === 0 ? '#ED185F' : '#FF8FAB'} />
              </g>
            ))}

            {/* Glowing Heart Halo Between Couple When Hug Active */}
            {hugActive && (
              <motion.circle
                cx="190"
                cy="145"
                r="52"
                fill="#ED185F"
                initial={{ scale: 0.5, opacity: 0.6 }}
                animate={{ scale: 1.25, opacity: 0.18 }}
                transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
              />
            )}

            {/* === CHARACTER 1: BOY (LEFT SIDE OF JHULA) === */}
            <motion.g
              animate={hugActive ? { x: 8 } : { x: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            >
              {/* Legs */}
              <path d="M 150 206 L 142 238" stroke="#161830" strokeWidth="10" strokeLinecap="round" />
              <path d="M 168 206 L 164 238" stroke="#161830" strokeWidth="10" strokeLinecap="round" />
              <ellipse cx="140" cy="240" rx="7" ry="4" fill="#F2DFB1" />
              <ellipse cx="163" cy="240" rx="7" ry="4" fill="#F2DFB1" />

              {/* Torso / Jacket */}
              <rect x="142" y="148" width="38" height="58" rx="14" fill="url(#fmBoyJacket)" />
              {/* Cozy Scarf */}
              <path d="M 148 150 Q 161 160 174 150" stroke="#ED185F" strokeWidth="6" strokeLinecap="round" fill="none" />

              {/* Arm reaching lovingly across her shoulder / holding hand */}
              <path
                d="M 176 164 Q 192 174 196 188"
                stroke="#2A2F63"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left hand holding chain */}
              <path d="M 143 164 Q 124 172 115 170" stroke="#2A2F63" strokeWidth="8" strokeLinecap="round" fill="none" />
              <circle cx="115" cy="170" r="4.5" fill="#F5C9A9" />

              {/* Neck & Head */}
              <rect x="155" y="138" width="12" height="14" rx="4" fill="#F5C9A9" />
              <circle cx="161" cy="122" r="18" fill="#F5C9A9" />
              {/* Styled Hair */}
              <path
                d="M 142 121 C 142 101, 180 98, 180 120 C 174 111, 152 111, 142 121 Z"
                fill="#1D1626"
              />
              <path d="M 146 108 Q 162 96 177 110" stroke="#1D1626" strokeWidth="5" strokeLinecap="round" fill="none" />
              {/* Eyes & Warm Smile looking slightly right */}
              <circle cx="157" cy="122" r="1.8" fill="#1D1626" />
              <circle cx="168" cy="122" r="1.8" fill="#1D1626" />
              <path d="M 157 129 Q 163 134 169 129" stroke="#9C4D46" strokeWidth="2" strokeLinecap="round" fill="none" />
            </motion.g>

            {/* === CHARACTER 2: GIRL (RIGHT SIDE OF JHULA) === */}
            <motion.g
              animate={hugActive ? { x: -8 } : { x: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            >
              {/* Flowing Hair Back & Swaying */}
              <motion.path
                d="M 206 116 C 194 134, 198 164, 212 178 C 228 182, 240 160, 236 128 Z"
                fill="#1E1428"
                animate={reduceMotion ? undefined : { skewX: [-3, 3, -3] }}
                transition={{ duration: currentSwing.duration, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Legs */}
              <path d="M 210 206 L 208 238" stroke="#F5C9A9" strokeWidth="7.5" strokeLinecap="round" />
              <path d="M 226 206 L 228 238" stroke="#F5C9A9" strokeWidth="7.5" strokeLinecap="round" />
              <ellipse cx="208" cy="240" rx="6.5" ry="3.8" fill="#ED185F" />
              <ellipse cx="228" cy="240" rx="6.5" ry="3.8" fill="#ED185F" />

              {/* Dress & Flowing Dupatta */}
              <path d="M 202 152 L 234 152 L 244 210 L 194 210 Z" fill="url(#fmGirlDress)" />
              <motion.path
                d="M 232 156 Q 254 174 248 202"
                stroke="#F2DFB1"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                opacity="0.88"
                animate={reduceMotion ? undefined : { d: ['M 232 156 Q 254 174 248 202', 'M 232 156 Q 262 168 256 196', 'M 232 156 Q 254 174 248 202'] }}
                transition={{ duration: currentSwing.duration, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Girl's Left Hand Holding Boy's Hand */}
              <path d="M 204 166 Q 196 178 196 188" stroke="#F5C9A9" strokeWidth="6.5" strokeLinecap="round" fill="none" />
              <circle cx="196" cy="188" r="4.5" fill="#F5C9A9" />
              {/* Girl's Right Hand Holding Chain */}
              <path d="M 234 166 Q 252 172 263 170" stroke="#F5C9A9" strokeWidth="6.5" strokeLinecap="round" fill="none" />
              <circle cx="263" cy="170" r="4.2" fill="#F5C9A9" />

              {/* Neck & Head */}
              <rect x="212" y="138" width="11" height="14" rx="4" fill="#F5C9A9" />
              <circle cx="217" cy="123" r="17" fill="#F5C9A9" />
              {/* Hair Bangs & Rose Clip */}
              <path
                d="M 199 124 C 199 102, 236 102, 235 125 C 228 112, 208 112, 199 124 Z"
                fill="#1E1428"
              />
              <circle cx="231" cy="114" r="4.2" fill="#ED185F" />
              <circle cx="231" cy="114" r="1.6" fill="#F2DFB1" />

              {/* Rosy Cheeks, Eyes & Sweet Smile */}
              <circle cx="206" cy="127" r="2.6" fill="#FF8FAB" opacity="0.65" />
              <circle cx="227" cy="127" r="2.6" fill="#FF8FAB" opacity="0.65" />
              <circle cx="211" cy="122" r="1.8" fill="#1D1626" />
              <circle cx="222" cy="122" r="1.8" fill="#1D1626" />
              <path d="M 211 129 Q 217 134 222 129" stroke="#B23A5A" strokeWidth="2" strokeLinecap="round" fill="none" />
            </motion.g>

            {/* Floating Heart Between Them */}
            <motion.g
              animate={reduceMotion ? undefined : { y: [-2, -8, -2], scale: hugActive ? [1, 1.35, 1] : [0.95, 1.1, 0.95] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M 190 100 C 190 95, 182 95, 182 101 C 182 106, 190 111, 190 111 C 190 111, 198 106, 198 101 C 198 95, 190 95, 190 100 Z"
                fill="#ED185F"
              />
            </motion.g>

            {/* Wooden Jhula Plank + Cushion + Flowers */}
            <rect x="104" y="206" width="172" height="14" rx="7" fill="url(#fmSeatWood)" stroke="#F2DFB1" strokeWidth="1.5" />
            <rect x="128" y="201" width="124" height="7" rx="3.5" fill="#7A143E" />
            <circle cx="112" cy="212" r="5" fill="#F2DFB1" />
            <circle cx="268" cy="212" r="5" fill="#F2DFB1" />
          </motion.g>
        </svg>
      </div>

      {/* Big Thumb-Friendly Controls (Mobile First, Well Spaced) */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={handlePushJhula}
          style={{ touchAction: 'manipulation' }}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F2DFB1]/45 bg-white/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#F2DFB1] transition active:scale-[0.98] hover:bg-white/20"
        >
          <Wind className="h-4 w-4 shrink-0" />
          Push Jhula Higher ✨
        </button>
        <button
          type="button"
          onClick={handleWarmHug}
          style={{ touchAction: 'manipulation' }}
          className="fm-cta-pink flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold text-white transition active:scale-[0.98]"
        >
          <Heart className="h-4 w-4 shrink-0 fill-white" />
          {hugActive ? 'Hug Sent ♥' : 'Send Jhula Hug 💞'}
        </button>
      </div>
    </div>
  );
}
