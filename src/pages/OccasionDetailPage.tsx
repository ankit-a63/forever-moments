import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Music2, Sparkles } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { OCCASION_MAP, createDefaultGiftPayload } from '@/data/occasions';
import type { OccasionSlug } from '@/types/gift';
import { ExperienceRenderer } from '@/templates/ExperienceRenderer';
import { NotFoundPage } from './LegalPages';

export function OccasionDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug || !(slug in OCCASION_MAP)) {
    return <NotFoundPage />;
  }

  const occ = OCCASION_MAP[slug as OccasionSlug];
  const sampleGift = createDefaultGiftPayload(occ.slug);
  sampleGift.recipientName = 'Ananya';
  sampleGift.senderName = 'Kabir';
  sampleGift.letter =
    'Here is a live interactive sample of how your Forever Moments surprise feels when opened by someone special.';

  return (
    <MainLayout>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/occasions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-brand hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Occasions
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full bg-gold-soft/45 px-3 py-1 text-xs font-bold uppercase tracking-widest text-navy-950">
              {occ.badgeText}
            </span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold text-navy-950">{occ.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-navy-800/80">{occ.description}</p>

            <ul className="mt-6 space-y-2.5">
              {occ.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-navy-950">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-2xl border border-navy-950/10 bg-white p-4 text-xs text-navy-800/80">
              <p className="flex items-center gap-2 font-semibold text-navy-950">
                <Music2 className="h-4 w-4 text-gold-brand" />
                Includes Smart Hindi &amp; English Music
              </p>
              <p className="mt-1">
                Up to {occ.maxPhotos} personal photo{occ.maxPhotos > 1 ? 's' : ''} · Estimated setup {occ.estimatedMinutes} min · 100% Free
              </p>
            </div>

            <Link
              to={`/create/${occ.slug}`}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-950 px-7 py-4 text-sm font-bold text-ivory shadow-lg transition hover:bg-violet-brand"
            >
              <Sparkles className="h-4 w-4 text-gold-brand" />
              Create {occ.shortTitle} Surprise Free
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-gold-brand/45 shadow-editorial">
              <div className="bg-navy-950 px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-widest text-gold-soft">
                Interactive Sample Demo — Try Clicking Inside
              </div>
              <ExperienceRenderer gift={sampleGift} isPreview />
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
