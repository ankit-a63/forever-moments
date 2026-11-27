import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { OCCASIONS } from '@/data/occasions';

const CATEGORIES = ['All', 'Signature', 'Celebration', 'Heartfelt', 'Interactive'] as const;

export function OccasionsPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');

  const filtered = OCCASIONS.filter((occ) => {
    const matchCategory = category === 'All' || occ.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      occ.title.toLowerCase().includes(q) ||
      occ.tagline.toLowerCase().includes(q) ||
      occ.description.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <MainLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-violet-brand">
            17 Interactive Templates
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-navy-950">
            Explore Every Occasion
          </h1>
          <p className="mt-3 text-base text-navy-800/75">
            Each template features its own tailored creator wizard, smart Hindi/English/Bhojpuri music pairing,
            and interactive recipient journey.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-navy-950 text-ivory'
                    : 'border border-navy-950/15 bg-white text-navy-800 hover:border-gold-brand'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search occasions..."
              aria-label="Search occasions"
              className="w-full rounded-full border border-navy-950/15 bg-white py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((occ) => (
            <article
              key={occ.slug}
              className="flex flex-col justify-between rounded-3xl border border-navy-950/10 bg-white p-6 shadow-sm transition hover:border-gold-brand hover:shadow-editorial"
            >
              <div>
                <div className={`mb-4 h-2 w-16 rounded-full bg-gradient-to-r ${occ.accentGradient}`} />
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-violet-brand">
                  <span>{occ.category}</span>
                  <span>~{occ.estimatedMinutes} min setup</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-navy-950">{occ.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-navy-800/75">{occ.description}</p>
                <ul className="mt-4 space-y-1.5 text-xs text-navy-800/80">
                  {occ.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-navy-950/10 pt-4">
                <Link
                  to={`/occasions/${occ.slug}`}
                  className="text-xs font-semibold text-violet-brand hover:underline"
                >
                  View Experience Guide
                </Link>
                <Link
                  to={`/create/${occ.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-navy-950 px-5 py-2 text-xs font-semibold text-ivory hover:bg-violet-brand"
                >
                  Create Free <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
