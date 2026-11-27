import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, MapPin, Sparkles } from 'lucide-react';
import type { GiftPayload } from '@/types/gift';
import { computeElapsedSince, formatReadableDate } from '@/utils/dates';
import { submitWeddingRsvp } from '@/services/giftService';
import { isSafeHttpOrMediaUrl } from '@/utils/security';

interface WeddingExperienceProps {
  gift: GiftPayload;
}

const INVITE_THEMES = {
  'royal-ivory': 'border-gold-brand/50 bg-[#FAF6F0] text-navy-950',
  'midnight-gold': 'border-gold-brand/50 bg-navy-950 text-ivory',
  'rose-marigold': 'border-rose-brand/50 bg-gradient-to-b from-[#FFF6F2] to-[#FCECEF] text-navy-950',
};

export function WeddingExperience({ gift }: WeddingExperienceProps) {
  const w = gift.wedding ?? {
    brideName: gift.recipientName || 'Aarohi',
    groomName: gift.senderName || 'Vivaan',
    weddingDateTime: new Date().toISOString().slice(0, 16),
    venueName: 'Royal Courtyard Pavilion',
    venueAddress: 'Jaipur, Rajasthan',
    mapUrl: 'https://maps.google.com',
    invitationTheme: 'royal-ivory' as const,
    events: [],
  };

  const [countdown, setCountdown] = useState(() => computeElapsedSince(w.weddingDateTime));
  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no' | 'maybe'>('yes');
  const [guestsCount, setGuestsCount] = useState(1);
  const [note, setNote] = useState('');
  const [rsvpSent, setRsvpSent] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeElapsedSince(w.weddingDateTime));
    }, 1000);
    return () => window.clearInterval(id);
  }, [w.weddingDateTime]);

  async function handleRsvp(e: React.FormEvent) {
    e.preventDefault();
    if (!guestName.trim()) return;
    const res = await submitWeddingRsvp({
      giftId: gift.id,
      guestName,
      attending,
      guestsCount,
      note,
    });
    if (res.ok) setRsvpSent(true);
  }

  const themeClass = INVITE_THEMES[w.invitationTheme] ?? INVITE_THEMES['royal-ivory'];
  const isDark = w.invitationTheme === 'midnight-gold';

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl border-2 p-8 sm:p-12 text-center shadow-editorial ${themeClass}`}
      >
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-gold-brand">
          <Sparkles className="h-4 w-4" />
          Wedding Invitation
        </p>
        <h2 className="mt-4 font-display text-4xl sm:text-6xl font-bold">
          {w.brideName || 'Bride'} & {w.groomName || 'Groom'}
        </h2>
        <p className={`mt-3 text-sm ${isDark ? 'text-ivory/80' : 'text-navy-800/80'}`}>
          Cordially invite you to celebrate their union on {formatReadableDate(w.weddingDateTime)}
        </p>

        {/* Live Countdown */}
        <div className="mx-auto mt-7 grid max-w-lg grid-cols-4 gap-2.5">
          {[
            ['Days', countdown.totalDays],
            ['Hours', countdown.hours],
            ['Mins', countdown.minutes],
            ['Secs', countdown.seconds],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className={`rounded-2xl border p-3 ${
                isDark ? 'border-gold-brand/30 bg-navy-900' : 'border-gold-brand/35 bg-white'
              }`}
            >
              <p className="font-display text-2xl sm:text-3xl font-bold text-gold-brand">{val}</p>
              <p className="text-[10px] uppercase tracking-wider opacity-75">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col items-center gap-2">
          <p className="font-display text-xl font-semibold">{w.venueName}</p>
          <p className="text-sm opacity-80">{w.venueAddress}</p>
          {w.mapUrl && isSafeHttpOrMediaUrl(w.mapUrl) && (
            <a
              href={w.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gold-brand px-5 py-2 text-xs font-semibold text-navy-950 hover:bg-gold-soft"
            >
              <MapPin className="h-3.5 w-3.5" />
              Open Venue Location
            </a>
          )}
        </div>
      </motion.section>

      {/* Event Schedule */}
      {w.events.length > 0 && (
        <section className="rounded-3xl border border-gold-brand/35 bg-white/95 p-6 sm:p-8 text-navy-950 shadow-editorial">
          <h3 className="text-center font-display text-3xl font-bold">Celebration Schedule</h3>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {w.events.map((ev) => (
              <div key={ev.id} className="rounded-2xl border border-gold-brand/30 bg-ivory p-4 text-center">
                <CalendarClock className="mx-auto h-5 w-5 text-violet-brand" />
                <h4 className="mt-2 font-display text-xl font-bold">{ev.title}</h4>
                <p className="mt-1 text-xs font-semibold text-violet-brand">{ev.time}</p>
                <p className="mt-1 text-xs text-navy-800/75">{ev.venue}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gift.photos.length > 0 && (
        <section className="rounded-3xl border border-gold-brand/35 bg-white/95 p-6 text-navy-950 shadow-editorial">
          <h3 className="mb-4 text-center font-display text-3xl font-bold">Engagement Memories</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gift.photos.map((p) => (
              <figure key={p.id} className="overflow-hidden rounded-2xl bg-ivory">
                <img src={p.url} alt={p.caption || 'Wedding memory'} className="h-56 w-full object-cover" />
                {p.caption && <figcaption className="p-2.5 text-center text-xs">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Working Guest RSVP Form */}
      <section className="rounded-3xl border border-gold-brand/40 bg-white/95 p-6 sm:p-8 text-navy-950 shadow-editorial">
        <h3 className="text-center font-display text-3xl font-bold">RSVP Your Presence</h3>
        {rsvpSent ? (
          <div className="mt-5 flex flex-col items-center gap-2 text-center text-emerald-700">
            <CheckCircle2 className="h-10 w-10" />
            <p className="font-semibold">Thank you, {guestName}! Your RSVP has been recorded.</p>
          </div>
        ) : (
          <form onSubmit={handleRsvp} className="mx-auto mt-5 max-w-md space-y-4">
            <div>
              <label htmlFor="rsvp-name" className="block text-sm font-medium">Your Full Name</label>
              <input
                id="rsvp-name"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-navy-950/15 px-3.5 py-2.5 text-sm"
                placeholder="Enter your name"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rsvp-attending" className="block text-sm font-medium">Attending?</label>
                <select
                  id="rsvp-attending"
                  value={attending}
                  onChange={(e) => setAttending(e.target.value as 'yes' | 'no' | 'maybe')}
                  className="mt-1 w-full rounded-xl border border-navy-950/15 px-3 py-2.5 text-sm"
                >
                  <option value="yes">Joyfully Attending</option>
                  <option value="maybe">Tentative</option>
                  <option value="no">Sending Blessings</option>
                </select>
              </div>
              <div>
                <label htmlFor="rsvp-count" className="block text-sm font-medium">Guests</label>
                <input
                  id="rsvp-count"
                  type="number"
                  min={1}
                  max={10}
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-navy-950/15 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rsvp-note" className="block text-sm font-medium">Blessings or Note</label>
              <textarea
                id="rsvp-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Wishing you a lifetime of joy..."
                className="mt-1 w-full rounded-xl border border-navy-950/15 px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-navy-950 py-3 text-sm font-semibold text-ivory transition hover:bg-violet-brand"
            >
              Confirm RSVP
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
