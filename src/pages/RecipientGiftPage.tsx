import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Hourglass, Lock, Sparkles } from 'lucide-react';
import { fetchPublishedGift, unlockGiftWithPassword } from '@/services/giftService';
import type { GiftPayload } from '@/types/gift';
import { ExperienceRenderer } from '@/templates/ExperienceRenderer';
import { computeElapsedSince, formatReadableDate } from '@/utils/dates';
import { decodeGiftFromUrl } from '@/utils/shareCodec';
import { BrandLogo } from '@/components/BrandLogo';

export function RecipientGiftPage() {
  const { code = '' } = useParams<{ code: string }>();

  const [status, setStatus] = useState<'loading' | 'ok' | 'not_found' | 'expired' | 'locked_until' | 'password_required'>(
    'loading',
  );
  const [gift, setGift] = useState<GiftPayload | null>(null);
  const [embeddedGift, setEmbeddedGift] = useState<GiftPayload | null>(null);
  const [unlockAt, setUnlockAt] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(() => computeElapsedSince(new Date().toISOString()));

  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const decoded = await decodeGiftFromUrl(window.location.hash, window.location.search);
      if (!active) return;
      setEmbeddedGift(decoded);
      const res = await fetchPublishedGift(code, decoded);
      if (!active) return;
      setStatus(res.status);
      if (res.gift) setGift(res.gift);
      if (res.unlockAt) {
        setUnlockAt(res.unlockAt);
        setCountdown(computeElapsedSince(res.unlockAt));
      }
    })();
    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    if (status !== 'locked_until' || !unlockAt) return;
    const id = window.setInterval(() => {
      const next = computeElapsedSince(unlockAt);
      setCountdown(next);
      if (!next.isFuture) {
        window.location.reload();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [status, unlockAt]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    setUnlocking(true);
    setPasswordError(null);
    const res = await unlockGiftWithPassword(code, passwordInput, embeddedGift);
    setUnlocking(false);
    if (res.ok && res.gift) {
      setGift(res.gift);
      setStatus('ok');
    } else {
      setPasswordError(res.error ?? 'Incorrect password.');
    }
  }

  if (status === 'loading') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-navy-950 text-ivory">
        <BrandLogo variant="dark" compact animated />
        <p className="mt-4 text-xs uppercase tracking-[0.24em] text-gold-soft">Unwrapping your moment...</p>
      </div>
    );
  }

  if (status === 'ok' && gift) {
    return <ExperienceRenderer gift={gift} />;
  }

  if (status === 'password_required') {
    return (
      <div className="fm-gradient-hero flex min-h-dvh items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-gold-brand/40 bg-white p-8 text-center text-navy-950 shadow-editorial">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-brand/10 text-violet-brand">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-bold">Private Surprise Locked</h1>
          <p className="mt-2 text-sm text-navy-800/75">
            Enter the secret password shared by the sender to reveal your surprise.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-3 text-left">
            <label htmlFor="gift-unlock-pw" className="sr-only">Secret Password</label>
            <input
              id="gift-unlock-pw"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter secret password..."
              className="w-full rounded-xl border border-navy-950/20 bg-ivory px-4 py-3 text-sm"
            />
            {passwordError && <p className="text-xs font-semibold text-rose-700">{passwordError}</p>}
            <button
              type="submit"
              disabled={unlocking}
              className="w-full rounded-full bg-navy-950 py-3 text-sm font-semibold text-ivory hover:bg-violet-brand"
            >
              {unlocking ? 'Checking...' : 'Unlock Surprise'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (status === 'locked_until' && unlockAt) {
    return (
      <div className="fm-gradient-hero flex min-h-dvh items-center justify-center px-4 text-ivory">
        <div className="w-full max-w-lg rounded-3xl border border-gold-brand/40 bg-navy-900/90 p-8 sm:p-10 text-center shadow-2xl">
          <Clock className="mx-auto h-11 w-11 text-gold-brand" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-gold-soft">
            Scheduled Midnight Unlock
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold">Almost Time for Your Surprise</h1>
          <p className="mt-2 text-sm text-ivory/75">Unlocks on {formatReadableDate(unlockAt)} at 12:00 AM.</p>

          <div className="mx-auto mt-7 grid max-w-md grid-cols-4 gap-2.5">
            {[
              ['Days', countdown.totalDays],
              ['Hours', countdown.hours],
              ['Mins', countdown.minutes],
              ['Secs', countdown.seconds],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-gold-brand/30 bg-navy-950 p-3">
                <p className="font-display text-3xl font-bold text-gold-soft">{val}</p>
                <p className="text-[10px] uppercase tracking-wider text-ivory/70">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ivory px-4">
        <div className="max-w-md rounded-3xl border border-gold-brand/40 bg-white p-9 text-center shadow-editorial">
          <Hourglass className="mx-auto h-11 w-11 text-violet-brand" />
          <h1 className="mt-3 font-display text-3xl font-bold text-navy-950">This Gift Link Has Expired</h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-800/75">
            For recipient privacy, Forever Moments surprises expire automatically after their chosen retention window.
          </p>
          <Link
            to="/create"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-950 px-6 py-3 text-xs font-semibold text-ivory"
          >
            <Sparkles className="h-4 w-4 text-gold-brand" />
            Create a New Surprise
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ivory px-4">
      <div className="max-w-md rounded-3xl border border-navy-950/10 bg-white p-9 text-center shadow-editorial">
        <h1 className="font-display text-3xl font-bold text-navy-950">Surprise Not Found</h1>
        <p className="mt-2 text-sm text-navy-800/75">
          This private link may be incomplete, deleted by its creator, or saved only on another browser in Local Mode.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-navy-950 px-6 py-3 text-xs font-semibold text-ivory"
        >
          Back to Forever Moments
        </Link>
      </div>
    </div>
  );
}
