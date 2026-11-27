import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Award, Eraser, Feather, ShieldCheck, Sparkles } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { PhotoPuzzleCanvas } from '@/templates/puzzle/PhotoPuzzleCanvas';
import { formatReadableDate } from '@/utils/dates';
import { WaxSealedLetter } from '@/templates/shared/WaxSealedLetter';

interface FriendshipMuseumExperienceProps {
  gift: GiftPayload;
  onCloseCurtains?: () => void;
  onFinaleViewed?: () => void;
}

const ROOM_TITLES = [
  'Museum Door (Knock 3x)',
  'Curator Plaque',
  'Memory Puzzle Wing',
  'Appreciation Alcove',
  'Fairy-Light Gallery',
  'The Reading Room',
  'The 5 Sacred Rules',
  'Signature Studio',
  'Friendship Certificate',
];

export function FriendshipMuseumExperience({ gift, onCloseCurtains, onFinaleViewed }: FriendshipMuseumExperienceProps) {
  const data = gift.friendship ?? {
    friendshipType: 'Best Friends',
    startDate: '2020-01-01',
    personality: 'Unstoppable duo',
    appreciationNotes: ['Note 1', 'Note 2', 'Note 3', 'Note 4', 'Note 5'] as [
      string,
      string,
      string,
      string,
      string,
    ],
    friendshipRules: ['Rule 1', 'Rule 2', 'Rule 3', 'Rule 4', 'Rule 5'] as [
      string,
      string,
      string,
      string,
      string,
    ],
    puzzlePhotoIndex: 0,
  };

  const [room, setRoom] = useState(0);

  useEffect(() => {
    if (room !== 8 || !onFinaleViewed) return;
    const id = window.setTimeout(() => onFinaleViewed(), 5000);
    return () => window.clearTimeout(id);
  }, [room, onFinaleViewed]);
  const [knocks, setKnocks] = useState(0);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>('');
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  const puzzlePhoto = gift.photos[data.puzzlePhotoIndex] ?? gift.photos[0];

  function handleKnock() {
    const next = knocks + 1;
    setKnocks(next);
    if (next >= 3) {
      confetti({ particleCount: 55, spread: 60 });
      window.setTimeout(() => setRoom(1), 500);
    }
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    drawingRef.current = true;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = '#ED185F';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
    ctx.stroke();
  }

  function endDraw() {
    drawingRef.current = false;
    if (sigCanvasRef.current) {
      setSignatureDataUrl(sigCanvasRef.current.toDataURL());
    }
  }

  function clearSignature() {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureDataUrl('');
  }

  function goToRoom(next: number) {
    setRoom(next);
    if (next === 8) {
      confetti({ particleCount: 95, spread: 80 });
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#F2DFB1]">
        <span>Room {room + 1} of 9</span>
        <span>{ROOM_TITLES[room]}</span>
      </div>
      <div className="mb-8 grid grid-cols-9 gap-1.5">
        {ROOM_TITLES.map((title, idx) => (
          <button
            key={title}
            type="button"
            title={title}
            aria-label={`Go to ${title}`}
            onClick={() => goToRoom(idx)}
            className={`h-2 rounded-full transition ${idx <= room ? 'bg-[#ED185F]' : 'bg-white/20'}`}
          />
        ))}
      </div>

      <motion.div
        key={room}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-[#D8B467]/35 bg-white/10 p-6 sm:p-10 text-white backdrop-blur-md shadow-2xl"
      >
        {room === 0 && (
          <div className="py-4 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2DFB1]">
              One Visitor Only
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold">
              The Museum of {gift.recipientName || 'Best Friend'}
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Curated by {gift.senderName || 'Your Forever Friend'} · Knock 3 times on the brass ring to enter.
            </p>

            {/* True 3D Hinged Arched Museum Door */}
            <div style={{ perspective: '1100px' }} className="mx-auto mt-7 w-44">
              <div className="relative h-64 w-44 rounded-t-full bg-gradient-to-b from-[#F2DFB1]/25 to-[#151424] shadow-inner">
                <motion.div
                  animate={
                    knocks >= 3
                      ? { rotateY: -78 }
                      : knocks > 0
                        ? { rotateY: [0, -5, 3, 0] }
                        : { rotateY: 0 }
                  }
                  transition={{ duration: knocks >= 3 ? 0.75 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
                  className="flex h-full w-full flex-col items-center justify-center rounded-t-full border-4 border-[#D8B467]/75 bg-gradient-to-b from-[#256D7B] to-[#174650] shadow-2xl"
                >
                  <span className="mb-4 rounded border border-[#F2DFB1]/50 bg-[#181728]/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                    {knocks} / 3 Knocks
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.85, rotate: 14 }}
                    onClick={handleKnock}
                    aria-label="Knock on museum door"
                    className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#F2DFB1] bg-[#D8B467]/20 text-xs font-bold text-[#F2DFB1] shadow-lg hover:bg-[#D8B467]/40"
                  >
                    KNOCK
                  </motion.button>
                </motion.div>
              </div>
            </div>
          </div>
        )}

        {room === 1 && (
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F2DFB1]">Curator’s Plaque</p>
            <h2 className="mt-2 font-display text-4xl font-bold">{data.friendshipType}</h2>
            <p className="mt-2 text-sm text-white/80">
              Established {formatReadableDate(data.startDate)} · Vibe: {data.personality}
            </p>
            <button type="button" onClick={() => goToRoom(2)} className="fm-cta-pink mt-7 rounded-full px-8 py-3 text-sm font-bold text-white">
              Enter Room 3: Photo Restoration →
            </button>
          </div>
        )}

        {room === 2 && (
          <div>
            <h2 className="mb-4 text-center font-display text-3xl font-bold">Exhibit A: Restore Our Snapshot</h2>
            <PhotoPuzzleCanvas
              imageUrl={puzzlePhoto?.url}
              difficulty="3x3"
              secretMessage={puzzlePhoto?.caption || 'No matter the distance, this friendship never fades.'}
            />
            <div className="mt-6 text-center">
              <button type="button" onClick={() => goToRoom(3)} className="fm-cta-pink rounded-full px-7 py-3 text-sm font-bold text-white">
                Enter Room 4: Appreciation Alcove →
              </button>
            </div>
          </div>
        )}

        {room === 3 && (
          <div>
            <h2 className="text-center font-display text-3xl font-bold">Five Things I Appreciate About You</h2>
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {data.appreciationNotes.map((note, idx) => (
                <div key={idx} className="rounded-2xl border border-[#F2DFB1]/30 bg-white/10 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">Exhibit #{idx + 1}</span>
                  <p className="mt-1 font-handwriting text-2xl">{note}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 text-center">
              <button type="button" onClick={() => goToRoom(4)} className="fm-cta-pink rounded-full px-7 py-3 text-sm font-bold text-white">
                Enter Room 5: Fairy-Light Wing →
              </button>
            </div>
          </div>
        )}

        {room === 4 && (
          <div>
            <h2 className="text-center font-display text-3xl font-bold">The Friendship Photo Wing</h2>
            {gift.photos.length === 0 ? (
              <p className="mt-4 text-center text-sm text-white/75">Curated memories displayed in spirit!</p>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {gift.photos.map((photo, idx) => (
                  <figure
                    key={photo.id}
                    className={`relative rounded-xl bg-white p-3 text-[#181728] shadow-xl ${
                      idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                    }`}
                  >
                    <span aria-hidden="true" className="fm-washi-tape absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-sm" />
                    <img src={photo.url} alt={photo.caption || 'Memory'} className="h-56 w-full rounded-lg object-cover" />
                    {photo.caption && <figcaption className="mt-2 text-center font-handwriting text-xl">{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
            <div className="mt-7 text-center">
              <button type="button" onClick={() => goToRoom(5)} className="fm-cta-pink rounded-full px-7 py-3 text-sm font-bold text-white">
                Enter Room 6: Reading Room →
              </button>
            </div>
          </div>
        )}

        {room === 5 && (
          <div className="text-center">
            <h2 className="mb-4 font-display text-3xl font-bold">The Reading Room Letter</h2>
            <WaxSealedLetter
              recipientName={gift.recipientName}
              senderName={gift.senderName}
              letter={gift.letter}
              handwriting={gift.theme.handwritingFont}
            />
            <button type="button" onClick={() => goToRoom(6)} className="fm-cta-pink mt-7 rounded-full px-7 py-3 text-sm font-bold text-white">
              Enter Room 7: Friendship Rules →
            </button>
          </div>
        )}

        {room === 6 && (
          <div>
            <div className="flex items-center justify-center gap-2 text-[#F2DFB1]">
              <ShieldCheck className="h-6 w-6" />
              <h2 className="font-display text-3xl font-bold text-white">Our Official Friendship Charter</h2>
            </div>
            <ol className="mt-6 space-y-3">
              {data.friendshipRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-sm font-medium">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ED185F] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  {rule}
                </li>
              ))}
            </ol>
            <div className="mt-7 text-center">
              <button type="button" onClick={() => goToRoom(7)} className="fm-cta-pink rounded-full px-7 py-3 text-sm font-bold text-white">
                Enter Room 8: Sign Guestbook →
              </button>
            </div>
          </div>
        )}

        {room === 7 && (
          <div className="text-center">
            <Feather className="mx-auto h-8 w-8 text-[#F2DFB1]" />
            <h2 className="mt-2 font-display text-3xl font-bold">Sign the Museum Guestbook</h2>
            <p className="mt-1 text-sm text-white/75">Draw your signature below with your finger or mouse.</p>

            <div className="mx-auto mt-5 max-w-md overflow-hidden rounded-2xl border-2 border-dashed border-[#F2DFB1]/60 bg-[#FFFDF9]">
              <canvas
                ref={sigCanvasRef}
                width={440}
                height={180}
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={endDraw}
                onPointerLeave={endDraw}
                className="block h-44 w-full touch-none cursor-crosshair"
              />
            </div>

            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={clearSignature}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold hover:bg-white/15"
              >
                <Eraser className="h-3.5 w-3.5" /> Clear
              </button>
              <button type="button" onClick={() => goToRoom(8)} className="fm-cta-pink rounded-full px-7 py-2.5 text-sm font-bold text-white">
                Claim Friendship Certificate →
              </button>
            </div>
          </div>
        )}

        {room === 8 && (
          <div className="rounded-2xl border-4 border-double border-[#D8B467] bg-[#FFFDF9] p-6 sm:p-10 text-center text-[#181728]">
            <Award className="mx-auto h-12 w-12 text-[#D8B467]" />
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-[#ED185F]">
              Certificate of Forever Friendship
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
              {gift.recipientName || 'Best Friend'} &amp; {gift.senderName || 'Curator'}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#5E535D]">
              Officially inducted into the Forever Moments Hall of Friendship since {formatReadableDate(data.startDate)}.
            </p>

            {signatureDataUrl && (
              <div className="mx-auto mt-5 w-48 border-b border-[#181728]/30 pb-1">
                <img src={signatureDataUrl} alt="Recipient signature" className="mx-auto h-16 object-contain" />
                <p className="text-[10px] uppercase tracking-widest text-[#5E535D]">Visitor Signature</p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#181728] px-5 py-2 text-xs font-bold text-[#F2DFB1]">
                <Sparkles className="h-3.5 w-3.5" />
                Museum Visit Complete
              </span>
              {onCloseCurtains && (
                <button
                  type="button"
                  onClick={onCloseCurtains}
                  className="rounded-full bg-[#3D071D] px-5 py-2 text-xs font-bold text-[#F2DFB1] hover:bg-[#59102C]"
                >
                  Close Curtains (Parda Lagayein)
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
