import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';

interface GiftBox3DProps {
  label?: string;
  recipientName?: string;
  onOpened?: () => void;
  primaryColor?: string;
  ribbonColor?: string;
}

/**
 * True CSS 3D isometric gift box with hinged 3D lid & satin ribbon bow
 * that physically lifts open in perspective space on tap.
 */
export function GiftBox3D({
  label = 'Pull Satin Ribbon to Open',
  recipientName,
  onOpened,
  primaryColor = '#ED185F',
  ribbonColor = '#F2DFB1',
}: GiftBox3DProps) {
  const [opened, setOpened] = useState(false);
  const reduceMotion = useReducedMotion();

  function handleOpen() {
    if (opened) return;
    setOpened(true);
    confetti({ particleCount: 95, spread: 80, origin: { y: 0.58 } });
    if (onOpened) {
      window.setTimeout(onOpened, 950);
    }
  }

  return (
    <div className="flex flex-col items-center py-6">
      <div style={{ perspective: '1000px' }} className="relative h-56 w-56 flex items-center justify-center">
        <motion.button
          type="button"
          onClick={handleOpen}
          aria-label={label}
          animate={
            reduceMotion
              ? undefined
              : opened
                ? { rotateX: -14, rotateY: 22, scale: 1.04 }
                : { rotateX: [-18, -14, -18], rotateY: [-28, -20, -28], y: [0, -7, 0] }
          }
          transition={
            opened
              ? { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
              : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-32 w-32 cursor-pointer focus:outline-none"
        >
          {/* Glowing Burst Inside Box When Opened */}
          {opened && (
            <motion.div
              initial={{ opacity: 0, scale: 0.4, y: 0 }}
              animate={{ opacity: [0, 1, 0.85], scale: [0.5, 1.35, 1.15], y: -58 }}
              transition={{ duration: 0.8 }}
              style={{ transform: 'translateZ(20px)' }}
              className="pointer-events-none absolute inset-x-0 -top-6 flex flex-col items-center"
            >
              <Sparkles className="h-10 w-10 text-[#F2DFB1] drop-shadow-[0_0_16px_rgba(242,223,177,0.95)]" />
              {recipientName && (
                <span className="mt-1 whitespace-nowrap rounded-full bg-[#181728]/90 px-3 py-0.5 font-handwriting text-xl text-[#F2DFB1] shadow">
                  For {recipientName}
                </span>
              )}
            </motion.div>
          )}

          {/* Box Front Face */}
          <div
            style={{
              background: `linear-gradient(145deg, ${primaryColor}, #9B1B4E)`,
              transform: 'translateZ(64px)',
            }}
            className="absolute inset-0 rounded-md border border-white/25 shadow-inner flex items-center justify-center"
          >
            <span style={{ backgroundColor: ribbonColor }} className="h-full w-6 opacity-95 shadow" />
          </div>

          {/* Box Back Face */}
          <div
            style={{
              backgroundColor: '#7A123B',
              transform: 'rotateY(180deg) translateZ(64px)',
            }}
            className="absolute inset-0 rounded-md border border-white/15"
          />

          {/* Box Right Face */}
          <div
            style={{
              background: `linear-gradient(145deg, #B81D4D, #6F1033)`,
              transform: 'rotateY(90deg) translateZ(64px)',
            }}
            className="absolute inset-0 rounded-md border border-white/20 flex items-center justify-center"
          >
            <span style={{ backgroundColor: ribbonColor }} className="h-full w-6 opacity-90" />
          </div>

          {/* Box Left Face */}
          <div
            style={{
              backgroundColor: '#8B143F',
              transform: 'rotateY(-90deg) translateZ(64px)',
            }}
            className="absolute inset-0 rounded-md border border-white/15 flex items-center justify-center"
          >
            <span style={{ backgroundColor: ribbonColor }} className="h-full w-6 opacity-90" />
          </div>

          {/* Box Bottom Shadow */}
          <div
            style={{
              backgroundColor: '#2A1424',
              transform: 'rotateX(-90deg) translateZ(64px)',
              boxShadow: '0 0 40px 12px rgba(0,0,0,0.55)',
            }}
            className="absolute inset-0 rounded-md"
          />

          {/* 3D Hinged Lid */}
          <motion.div
            animate={opened ? { rotateX: 118, y: -22, z: -26 } : { rotateX: 0, y: 0, z: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformStyle: 'preserve-3d',
              transformOrigin: 'top center',
            }}
            className="absolute -inset-x-2 -top-4 h-9"
          >
            {/* Lid Top */}
            <div
              style={{
                background: `linear-gradient(135deg, #FF5874, ${primaryColor})`,
                transform: 'rotateX(90deg) translateZ(18px)',
              }}
              className="absolute inset-x-0 -top-14 h-36 rounded-md border border-white/30 flex items-center justify-center shadow-lg"
            >
              {/* Cross Ribbon on Lid */}
              <span style={{ backgroundColor: ribbonColor }} className="absolute inset-y-0 w-6" />
              <span style={{ backgroundColor: ribbonColor }} className="absolute inset-x-0 h-6" />
              {/* Bow Loops */}
              <div className="relative z-10 flex items-center gap-1">
                <span
                  style={{ borderColor: ribbonColor }}
                  className="h-7 w-7 -rotate-12 rounded-full border-[5px] bg-white/15"
                />
                <span
                  style={{ borderColor: ribbonColor }}
                  className="h-7 w-7 rotate-12 rounded-full border-[5px] bg-white/15"
                />
              </div>
            </div>

            {/* Lid Front Skirt */}
            <div
              style={{
                backgroundColor: primaryColor,
                transform: 'translateZ(68px)',
              }}
              className="absolute inset-0 rounded-md border border-white/25 flex items-center justify-center shadow-md"
            >
              <span style={{ backgroundColor: ribbonColor }} className="h-full w-6" />
            </div>

            {/* Lid Right Skirt */}
            <div
              style={{
                backgroundColor: '#A61745',
                transform: 'rotateY(90deg) translateZ(68px)',
              }}
              className="absolute inset-0 rounded-md border border-white/20 flex items-center justify-center"
            >
              <span style={{ backgroundColor: ribbonColor }} className="h-full w-6" />
            </div>
          </motion.div>
        </motion.button>
      </div>

      <button
        type="button"
        onClick={handleOpen}
        className="fm-cta-pink mt-4 rounded-full px-7 py-3 text-sm font-bold text-white transition"
      >
        {opened ? 'Unwrapping Surprise...' : label}
      </button>
    </div>
  );
}
