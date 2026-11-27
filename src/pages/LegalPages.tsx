import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { deletePublishedGift } from '@/services/giftService';

export function PrivacyPage() {
  return (
    <MainLayout>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-navy-950">Privacy Policy</h1>
        <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-violet-brand">
          Effective for Forever Moments (India)
        </p>

        <div className="mt-7 space-y-5 rounded-3xl border border-navy-950/10 bg-white p-8 text-sm leading-relaxed text-navy-800/85 shadow-sm">
          <p>
            <strong>1. Data We Process:</strong> When you create a digital gift, we store only the names, text
            messages, photos, music preference, and optional settings you choose to include in that gift.
          </p>
          <p>
            <strong>2. Private Share Links:</strong> Published gifts are accessible only via unpredictable share codes
            and are never listed in any public browse directory. Optional password protection hashes your secret code
            before storage rather than storing plaintext passwords.
          </p>
          <p>
            <strong>3. Expiry & Automatic Retention Limits:</strong> Gifts default to a 90-day lifespan (configurable
            between 30 and 365 days). Once expired, links cease displaying recipient content and associated records
            and photos are scheduled for deletion.
          </p>
          <p>
            <strong>4. Local Development Mode:</strong> If you use Forever Moments without a configured Supabase
            backend, all drafts and previews stay exclusively in your local browser storage.
          </p>
          <p>
            <strong>5. Indian DPDP Alignment:</strong> We do not sell personal data, run third-party ad trackers, or
            require recipient accounts. You may request deletion anytime via our{' '}
            <Link to="/data-deletion" className="font-semibold text-violet-brand underline">
              Data Deletion
            </Link>{' '}
            page.
          </p>
        </div>
      </section>
    </MainLayout>
  );
}

export function TermsPage() {
  return (
    <MainLayout>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-navy-950">Terms & Conditions</h1>
        <div className="mt-7 space-y-5 rounded-3xl border border-navy-950/10 bg-white p-8 text-sm leading-relaxed text-navy-800/85 shadow-sm">
          <p>
            <strong>1. Free Service:</strong> Forever Moments is provided free of charge for personal, respectful,
            non-commercial digital gifting and celebration invitations.
          </p>
          <p>
            <strong>2. Acceptable Content:</strong> Creators must only upload photographs and external music links they
            have the right to share, and must not publish unlawful, harassing, defamatory, or explicit content.
          </p>
          <p>
            <strong>3. Reporting & Moderation:</strong> Recipients can report inappropriate gifts directly from the gift
            experience. Administrators may delete reported or policy-violating gifts immediately.
          </p>
          <p>
            <strong>4. Service Availability:</strong> Forever Moments relies on free-tier cloud infrastructure when
            deployed with Supabase; creators should retain personal backups of treasured photographs.
          </p>
        </div>
      </section>
    </MainLayout>
  );
}

export function DataDeletionPage() {
  const [shareCode, setShareCode] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  async function handleDeleteCode(e: React.FormEvent) {
    e.preventDefault();
    const code = shareCode.trim().split('/').pop() ?? '';
    if (!code) return;
    const deleted = await deletePublishedGift(code);
    setStatus(
      deleted
        ? `Gift "${code}" and its local/associated references have been deleted.`
        : `No gift matching "${code}" could be deleted directly (or admin verification is required in cloud mode).`,
    );
  }

  function handleClearLocalBrowser() {
    localStorage.removeItem('fm_drafts_v1');
    localStorage.removeItem('fm_local_published_v1');
    localStorage.removeItem('fm_local_rsvps_v1');
    setStatus('All local drafts and browser-stored previews have been permanently cleared.');
  }

  return (
    <MainLayout>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-navy-950">Data Deletion Controls</h1>
        <p className="mt-2 text-sm text-navy-800/75">
          Manage and remove your drafts or published gift records directly.
        </p>

        <div className="mt-8 space-y-6">
          <form onSubmit={handleDeleteCode} className="rounded-3xl border border-navy-950/10 bg-white p-7 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-navy-950">Delete a Gift by Share Code</h2>
            <p className="mt-1 text-xs text-navy-800/75">
              Enter your share code or full URL (e.g. <code>AbC123XyZ...</code>).
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                value={shareCode}
                onChange={(e) => setShareCode(e.target.value)}
                placeholder="Paste share code or link..."
                className="flex-1 rounded-xl border border-navy-950/15 bg-ivory px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-rose-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Gift
              </button>
            </div>
          </form>

          <div className="rounded-3xl border border-navy-950/10 bg-white p-7 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-navy-950">Clear All Local Browser Drafts</h2>
            <p className="mt-1 text-xs text-navy-800/75">
              Immediately wipes drafts, local previews, and local RSVPs stored on this device.
            </p>
            <button
              type="button"
              onClick={handleClearLocalBrowser}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-5 py-2.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Local Storage Now
            </button>
          </div>

          {status && (
            <div role="status" className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              {status}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}

export function NotFoundPage() {
  return (
    <MainLayout>
      <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <p className="font-display text-7xl font-bold text-gold-brand">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy-950">This Moment Could Not Be Found</h1>
        <p className="mt-3 text-sm text-navy-800/75">
          The page or gift link you followed does not exist or may have been moved.
        </p>
        <div className="mt-7 flex gap-3">
          <Link to="/" className="rounded-full bg-navy-950 px-6 py-3 text-xs font-semibold text-ivory">
            Return Home
          </Link>
          <Link to="/create" className="rounded-full border border-navy-950/15 bg-white px-6 py-3 text-xs font-semibold">
            Create a Surprise
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}
