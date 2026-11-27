import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart } from 'lucide-react';

export function VirtualHugButton({ senderName }: { senderName?: string }) {
  const [hugged, setHugged] = useState(false);

  function sendHug() {
    setHugged(true);
    confetti({
      particleCount: 95,
      spread: 90,
      origin: { y: 0.65 },
      colors: ['#ED185F', '#FF8FAB', '#F2DFB1', '#FFFFFF'],
    });
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#F2DFB1]/35 bg-white/10 p-6 text-center text-white backdrop-blur-md">
      {hugged && (
        <motion.span
          initial={{ scale: 0.3, opacity: 0.9 }}
          animate={{ scale: 3.5, opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="pointer-events-none absolute left-1/2 top-1/2 -ml-12 -mt-12 h-24 w-24 rounded-full border-4 border-[#FF8FAB]"
        />
      )}

      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.93 }}
        onClick={sendHug}
        className="fm-cta-pink inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold text-white shadow-xl"
      >
        <Heart className="h-4 w-4 fill-white" />
        {hugged ? 'Warm Virtual Hug Sent ♥' : 'Tap for a Virtual Warm Hug'}
      </motion.button>

      {hugged && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 font-handwriting text-2xl text-[#F2DFB1]"
        >
          “Consider this a tight hug for today{senderName ? ` from ${senderName}` : ''}, no matter the distance.”
        </motion.p>
      )}
    </div>
  );
}
