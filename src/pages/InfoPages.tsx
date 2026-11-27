import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Mail,
  MailOpen,
  Pause,
  Play,
  Plus,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';

const HOW_IT_WORKS_STEPS = [
  {
    id: 'pick',
    title: '1. Pick a moment',
    subtitle: 'Choose Birthday, Partner, Best Friend Museum, Anniversary, Apology, or Photo Puzzle.',
    screenTitle: 'Choose an Occasion',
    screenDetail: '17 custom templates · Always free',
  },
  {
    id: 'magic',
    title: '2. Add your magic',
    subtitle: 'Upload photos, tap writing sparks, and pick Hindi or English music.',
    screenTitle: 'Add Photos & Music',
    screenDetail: 'Hindi & English tracks',
  },
  {
    id: 'preview',
    title: '3. Watch it free',
    subtitle: 'Experience every candle, balloon, puzzle, and wax seal on mobile or desktop first.',
    screenTitle: 'Full Live Preview',
    screenDetail: 'Zero paywalls · Edit anytime',
  },
  {
    id: 'share',
    title: '4. Share the private link',
    subtitle: 'Generate an unpredictable URL & QR code to send straight on WhatsApp or Instagram.',
    screenTitle: 'Private Link Ready',
    screenDetail: 'QR Code + WhatsApp share',
  },
  {
    id: 'open',
    title: '5. They unwrap it',
    subtitle: 'No app download or login needed—just tap open and feel the emotion.',
    screenTitle: 'Wax Seal Broken!',
    screenDetail: 'Typewriter letter & music playing',
  },
];

export function HowItWorksPage() {
  const [tab, setTab] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [autoCycle, setAutoCycle] = useState(false);

  const current = HOW_IT_WORKS_STEPS[tab];

  return (
    <MainLayout>
      <section className="bg-[#FFF8FA] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ED185F]/20 bg-white px-4 py-1.5 text-xs font-bold text-[#181728] hover:border-[#ED185F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>

          <div className="mt-6 text-center">
            <span className="inline-block rounded-full bg-[#FCEBF1] px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#ED185F]">
              How It Works · 100% Free
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-[#181728] sm:text-6xl">
              From your phone to their heart in{' '}
              <span className="text-[#ED185F]">five minutes</span>
            </h1>
          </div>

          {/* 5-Step Interactive Phone Simulator */}
          <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5E535D]">
                  Interactive Walkthrough
                </span>
                <button
                  type="button"
                  onClick={() => setAutoCycle((a) => !a)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ED185F]/25 bg-white px-3 py-1 text-xs font-semibold text-[#ED185F]"
                >
                  {autoCycle ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {autoCycle ? 'Pause' : 'Step ' + (tab + 1) + ' of 5'}
                </button>
              </div>

              {HOW_IT_WORKS_STEPS.map((step, idx) => {
                const active = tab === idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setTab(idx)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-[#ED185F]/35 bg-white shadow-[0_14px_30px_-12px_rgba(237,24,95,0.2)]'
                        : 'border-transparent bg-white/60 hover:bg-white'
                    }`}
                  >
                    <h2 className="font-display text-xl font-bold text-[#181728]">{step.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E535D]">{step.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center lg:col-span-6">
              <div className="w-72 rounded-[2.5rem] border-[8px] border-[#181728] bg-[#181728] p-2 shadow-2xl">
                <div className="fm-starry-plum flex h-[410px] flex-col items-center justify-between rounded-[1.9rem] p-6 text-center text-white">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                    Step {tab + 1} / 5
                  </span>
                  <div>
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ED185F] text-white shadow-lg">
                      {tab === 3 ? <QrCode className="h-7 w-7" /> : tab === 4 ? <MailOpen className="h-7 w-7" /> : <Sparkles className="h-7 w-7" />}
                    </div>
                    <h3 className="font-display text-3xl font-bold">{current.screenTitle}</h3>
                    <p className="mt-2 text-xs text-white/75">{current.screenDetail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab((t) => (t + 1) % HOW_IT_WORKS_STEPS.length)}
                    className="fm-cta-pink w-full rounded-full py-2.5 text-xs font-bold text-white"
                  >
                    Next Screen →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2x2 Floating Badge Process Cards */}
          <div className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-2">
            {[
              ['STEP 1', 'Pick a template', 'Birthday cake, 9-room Friendship Museum, Partner story, Anniversary, Proposal, Apology, or Photo Puzzle.', ['17 templates', 'Under 5 min']],
              ['STEP 2', 'Compose with sparks', 'Stuck on what to write? Tap any “Need a spark?” chip to populate warm messages and customize them.', ['Photo optimization', 'Hindi & English']],
              ['STEP 3', 'Preview everything free', 'No hidden unlock fees. Test every balloon pop, candle, puzzle, and letter before publishing.', ['Desktop & mobile preview', 'Zero checkout']],
              ['STEP 4', 'Share privately', 'Send via WhatsApp or QR code. Protect with an optional password or scheduled midnight unlock.', ['No app required', '90-day default']],
            ].map(([badge, title, body, tags]) => (
              <div key={String(badge)} className="relative rounded-3xl border border-[#ED185F]/15 bg-white p-7 pt-9 shadow-sm">
                <span className="absolute -top-3.5 left-6 rounded-full bg-gradient-to-r from-[#ED185F] to-[#FF5874] px-4 py-1 text-xs font-bold text-white shadow">
                  {String(badge)}
                </span>
                <h3 className="font-display text-2xl font-bold text-[#181728]">{String(title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E535D]">{String(body)}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(tags as string[]).map((t) => (
                    <span key={t} className="rounded-full bg-[#FCEBF1] px-3 py-1 text-[11px] font-semibold text-[#ED185F]">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="mx-auto mt-16 max-w-3xl space-y-3">
            {[
              ['Can I preview the full experience before sharing?', 'Yes, 100%. Every animation, photo, and song plays inside Live Preview for free.'],
              ['Is there any payment or subscription?', 'Never. Forever Moments is completely free—no payment gateways, no hidden fees.'],
              ['How long does my link stay active?', 'Links default to 90 days (configurable up to 365 days) and can be deleted early anytime.'],
            ].map(([q, a], idx) => {
              const open = openFaq === idx;
              return (
                <div key={q} className="rounded-2xl border border-[#ED185F]/15 bg-white px-5 py-4 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-[#181728]"
                  >
                    {q}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCEBF1] text-[#ED185F]">
                      <Plus className={`h-4 w-4 transition ${open ? 'rotate-45' : ''}`} />
                    </span>
                  </button>
                  {open && <p className="mt-2 text-sm text-[#5E535D]">{a}</p>}
                </div>
              );
            })}
          </div>

          {/* Gradient Banner */}
          <div className="mt-16 rounded-3xl bg-gradient-to-r from-[#ED185F] to-[#FF6B6B] p-10 text-center text-white shadow-editorial">
            <h2 className="font-display text-4xl font-bold sm:text-5xl">
              Your person is one link away
            </h2>
            <p className="mt-2 text-sm text-white/90">
              Takes under 5 minutes · 100% Free Forever · Zero ads
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/create"
                className="rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#ED185F] shadow transition hover:scale-105"
              >
                Create a Surprise
              </Link>
              <Link
                to="/create/apology"
                className="rounded-full border border-white/60 bg-white/10 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/20"
              >
                Send an Apology
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export function AboutPage() {
  return (
    <MainLayout>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ED185F]">Our Story</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#181728]">
          Crafted for Meaningful Moments
        </h1>
        <div className="mt-6 space-y-5 rounded-3xl border border-[#ED185F]/15 bg-white p-8 text-base leading-relaxed text-[#5E535D] shadow-sm">
          <p>
            Forever Moments was built around a simple belief: heartfelt gestures should feel tactile, personal,
            and completely free—without paywalls standing between you and someone you care about.
          </p>
          <p>
            Designed in India with support for Hindi and English music traditions, our platform blends
            paper-craft warmth, interactive Canvas experiences, and privacy-respecting sharing so every link feels
            like unwrapping a real keepsake.
          </p>
          <div className="flex items-center gap-2 pt-2 font-display text-2xl font-bold text-[#ED185F]">
            <Heart className="h-5 w-5 fill-[#ED185F]" />
            Every Moment Deserves to Last Forever.
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);
  const supportEmail = (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) || 'ankitsani6288@gmail.com';
  const whatsappNumber = '6388873564';

  return (
    <MainLayout>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ED185F]">
          Direct Support · Forever Moments
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#181728]">Contact Us</h1>
        <p className="mt-2 text-sm text-[#5E535D]">
          Created with care by <span className="font-bold text-[#181728]">Ankit Singh</span>. Questions, custom suggestions,
          or privacy/takedown requests? Message directly on WhatsApp or Gmail below.
        </p>

        {/* Direct WhatsApp + Gmail Contact Cards */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <a
            href={`https://wa.me/91${whatsappNumber}?text=${encodeURIComponent('Hi Ankit! Reaching out about Forever Moments.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-[#25D366]/35 bg-[#F2FFF6] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#25D366] hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-sm transition group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.23 1.07-2.54c.28-.31.61-.39.81-.39h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.31.79 1.3 1.69 2.1 1.16 1.03 2.13 1.35 2.44 1.5.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.21-.31.41-.26.69-.15.28.1 1.78.84 2.09.99.31.15.51.23.58.36.08.13.08.76-.16 1.44z" />
              </svg>
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#128C7E]">WhatsApp Support</p>
              <p className="mt-0.5 text-lg font-bold text-[#181728]">{whatsappNumber}</p>
              <p className="text-xs text-[#5E535D]">Tap to chat on WhatsApp →</p>
            </div>
          </a>

          <a
            href={`mailto:${supportEmail}`}
            className="group flex items-center gap-4 rounded-2xl border border-[#ED185F]/25 bg-[#FFF8FA] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#ED185F] hover:shadow-md"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EA4335] text-white shadow-sm transition group-hover:scale-105">
              <Mail className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA4335]">Gmail Support</p>
              <p className="mt-0.5 truncate text-base font-bold text-[#181728]">{supportEmail}</p>
              <p className="text-xs text-[#5E535D]">Tap to send email →</p>
            </div>
          </a>
        </div>

        <div className="mt-8 rounded-3xl border border-[#ED185F]/15 bg-white p-7 shadow-sm">
          {sent ? (
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <p className="text-sm font-medium">
                Message prepared! For urgent deletion or support requests, please also email {supportEmail}.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium">Your Name</label>
                <input id="contact-name" required className="mt-1 w-full rounded-xl border border-[#181728]/15 bg-[#FFF8FA] px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium">Email Address</label>
                <input id="contact-email" type="email" required className="mt-1 w-full rounded-xl border border-[#181728]/15 bg-[#FFF8FA] px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label htmlFor="contact-msg" className="block text-sm font-medium">Message</label>
                <textarea id="contact-msg" rows={4} required className="mt-1 w-full rounded-xl border border-[#181728]/15 bg-[#FFF8FA] px-4 py-2.5 text-sm" />
              </div>
              <button
                type="submit"
                className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
              >
                <Mail className="h-4 w-4" />
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>
    </MainLayout>
  );
}

export function FaqPage() {
  const faqs = [
    ['Is Forever Moments completely free?', 'Yes. All 17 templates, previews, QR codes, and sharing features are 100% free with zero payment required.'],
    ['What happens when a gift expires?', 'Gifts expire automatically after your selected window (default 90 days). Expired links display a polite expired notice.'],
    ['Can I protect a surprise with a password?', 'Yes. Enable password protection in Theme & Privacy and share the secret code separately with your recipient.'],
    ['Why does my link say Local Development Mode?', 'When Supabase backend credentials are not configured in .env, gifts are saved locally in your browser so you can create and preview safely.'],
    ['Can I delete a gift early?', 'Yes. Use the Data Deletion page to clear local data immediately or remove a published gift code.'],
  ];

  return (
    <MainLayout>
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#181728]">Frequently Asked Questions</h1>
        <div className="mt-8 space-y-4">
          {faqs.map(([q, a]) => (
            <div key={q} className="rounded-2xl border border-[#ED185F]/15 bg-white p-6 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-[#181728]">{q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5E535D]">{a}</p>
            </div>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
