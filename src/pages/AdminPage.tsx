import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Database,
  HardDrive,
  Lock,
  LogOut,
  Music2,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { isSupabaseConfigured, supabase } from '@/services/supabaseClient';
import {
  addCustomMusicTrack,
  deletePublishedGift,
  getAdminStats,
  getAppErrors,
  getMergedMusicCatalog,
  type AdminStats,
} from '@/services/giftService';
import { OCCASIONS } from '@/data/occasions';
import type { MusicLanguage, OccasionSlug } from '@/types/gift';
import { formatReadableDate } from '@/utils/dates';

export function AdminPage() {
  const [authorized, setAuthorized] = useState(!isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [errors, setErrors] = useState(getAppErrors());
  const [tracks, setTracks] = useState(getMergedMusicCatalog());

  // Add music track state
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newLang, setNewLang] = useState<MusicLanguage>('Hindi');
  const [newOccasion, setNewOccasion] = useState<OccasionSlug>('birthday');
  const [newAudioUrl, setNewAudioUrl] = useState('');

  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) {
      void loadDashboard();
      return;
    }

    client.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: adminRow } = await client
          .from('admin_users')
          .select('user_id')
          .eq('user_id', data.session.user.id)
          .maybeSingle();
        if (adminRow) {
          setAuthorized(true);
          void loadDashboard();
        }
      }
    });
  }, []);

  async function loadDashboard() {
    try {
      const data = await getAdminStats();
      setStats(data);
      setErrors(getAppErrors());
      setTracks(getMergedMusicCatalog());
    } catch (err) {
      setAuthError(String(err));
    }
  }

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      setAuthError(error?.message ?? 'Invalid credentials.');
      return;
    }
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (!adminRow) {
      await supabase.auth.signOut();
      setAuthError('Access denied: this user is not listed in admin_users.');
      return;
    }
    setAuthorized(true);
    void loadDashboard();
  }

  async function handleDeleteGift(code: string) {
    const ok = await deletePublishedGift(code);
    if (ok) void loadDashboard();
  }

  function handleAddTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addCustomMusicTrack({
      id: `custom-${crypto.randomUUID().slice(0, 8)}`,
      title: newTitle.trim(),
      artist: newArtist.trim() || 'Forever Moments Admin',
      language: newLang,
      occasions: [newOccasion],
      moods: ['celebration'],
      durationLabel: '2:00',
      recommended: true,
      licenseNote: 'Admin-approved track',
      audioUrl: newAudioUrl.trim() || undefined,
      synthPreset: {
        tempoBpm: 96,
        scaleNotesHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
        chordProgression: [
          [261.63, 329.63, 392.0],
          [196.0, 246.94, 293.66],
        ],
        timbre: 'piano-warm',
      },
    });
    setNewTitle('');
    setNewArtist('');
    setNewAudioUrl('');
    setTracks(getMergedMusicCatalog());
  }

  return (
    <MainLayout>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {!authorized ? (
          <div className="mx-auto max-w-md rounded-3xl border border-gold-brand/40 bg-white p-8 shadow-editorial">
            <Lock className="mx-auto h-10 w-10 text-violet-brand" />
            <h1 className="mt-3 text-center font-display text-3xl font-bold text-navy-950">Admin Sign In</h1>
            <p className="mt-1 text-center text-xs text-navy-800/75">
              Authenticated via Supabase Auth &amp; protected by the <code>admin_users</code> RLS table.
            </p>
            <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-medium">Admin Email</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-navy-950/15 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="admin-pw" className="block text-sm font-medium">Password</label>
                <input
                  id="admin-pw"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-navy-950/15 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              {authError && <p className="text-xs font-semibold text-rose-700">{authError}</p>}
              <button
                type="submit"
                className="w-full rounded-full bg-navy-950 py-3 text-sm font-semibold text-ivory hover:bg-violet-brand"
              >
                Sign In to Dashboard
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-brand">
                  Operations & Moderation
                </p>
                <h1 className="mt-1 font-display text-4xl font-bold text-navy-950">Admin Dashboard</h1>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-brand/40 bg-white px-4 py-2 text-xs font-semibold">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {isSupabaseConfigured ? 'Supabase RLS Protected' : 'Local Dev Inspector'}
                </span>
                {isSupabaseConfigured && supabase && (
                  <button
                    type="button"
                    onClick={() => {
                      void supabase?.auth.signOut();
                      setAuthorized(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy-950 px-4 py-2 text-xs font-semibold text-ivory"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                )}
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Total Published Gifts', stats?.totalGifts ?? 0, Database],
                ['Expired Gifts', stats?.expiredCount ?? 0, AlertTriangle],
                ['Reported Gifts', stats?.reportedCount ?? 0, AlertTriangle],
                ['Est. Storage Used', `${stats?.estimatedStorageKb ?? 0} KB`, HardDrive],
              ].map(([label, val, Icon]) => {
                const Cmp = Icon as typeof Database;
                return (
                  <div key={String(label)} className="rounded-3xl border border-navy-950/10 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between text-navy-800/70">
                      <span className="text-xs font-semibold uppercase tracking-wider">{String(label)}</span>
                      <Cmp className="h-4 w-4 text-violet-brand" />
                    </div>
                    <p className="mt-2 font-display text-4xl font-bold text-navy-950">{String(val)}</p>
                  </div>
                );
              })}
            </div>

            {/* Gifts Table + Occasion Breakdown */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-3xl border border-navy-950/10 bg-white p-6 shadow-sm lg:col-span-2">
                <h2 className="font-display text-2xl font-bold text-navy-950">Recent & Reported Gifts</h2>
                {!stats || stats.recentGifts.length === 0 ? (
                  <p className="mt-4 text-sm text-navy-800/70">
                    No published gifts yet. Create and publish one in the Creator Studio to see live analytics.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-navy-950/10 text-navy-800/65">
                        <tr>
                          <th className="py-2 pr-3">Code</th>
                          <th className="py-2 pr-3">Occasion</th>
                          <th className="py-2 pr-3">For / From</th>
                          <th className="py-2 pr-3">Views</th>
                          <th className="py-2 pr-3">Expires</th>
                          <th className="py-2">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-navy-950/5">
                        {stats.recentGifts.map((g) => (
                          <tr key={g.id}>
                            <td className="py-2.5 pr-3 font-mono font-semibold">{g.shareCode}</td>
                            <td className="py-2.5 pr-3 capitalize">{g.occasion}</td>
                            <td className="py-2.5 pr-3">
                              {g.recipientName} ← {g.senderName}
                              {g.isReported && (
                                <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                                  Reported
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 pr-3">{g.viewCount}</td>
                            <td className="py-2.5 pr-3">{formatReadableDate(g.expiresAt)}</td>
                            <td className="py-2.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteGift(g.shareCode)}
                                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                <Trash2 className="h-3 w-3" /> Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-navy-950/10 bg-white p-6 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-navy-950">By Occasion</h2>
                <div className="mt-4 space-y-2 text-xs">
                  {OCCASIONS.slice(0, 10).map((occ) => (
                    <div key={occ.slug} className="flex items-center justify-between rounded-xl bg-ivory px-3 py-2">
                      <span className="font-medium">{occ.shortTitle}</span>
                      <span className="font-bold text-violet-brand">{stats?.byOccasion[occ.slug] ?? 0}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Music Catalog Manager & Error Monitor */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-navy-950/10 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Music2 className="h-5 w-5 text-violet-brand" />
                  <h2 className="font-display text-2xl font-bold text-navy-950">
                    Music Catalog ({tracks.length} Tracks)
                  </h2>
                </div>
                <form onSubmit={handleAddTrack} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Track Title"
                    className="rounded-xl border border-navy-950/15 bg-ivory px-3 py-2 text-xs"
                  />
                  <input
                    value={newArtist}
                    onChange={(e) => setNewArtist(e.target.value)}
                    placeholder="Artist Name"
                    className="rounded-xl border border-navy-950/15 bg-ivory px-3 py-2 text-xs"
                  />
                  <select
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value as MusicLanguage)}
                    className="rounded-xl border border-navy-950/15 bg-ivory px-3 py-2 text-xs"
                  >
                    <option value="Hindi">Hindi</option>
                    <option value="English">English</option>
                  </select>
                  <select
                    value={newOccasion}
                    onChange={(e) => setNewOccasion(e.target.value as OccasionSlug)}
                    className="rounded-xl border border-navy-950/15 bg-ivory px-3 py-2 text-xs"
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o.slug} value={o.slug}>{o.shortTitle}</option>
                    ))}
                  </select>
                  <input
                    type="url"
                    value={newAudioUrl}
                    onChange={(e) => setNewAudioUrl(e.target.value)}
                    placeholder="Optional HTTPS royalty-free MP3 URL"
                    className="rounded-xl border border-navy-950/15 bg-ivory px-3 py-2 text-xs sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-navy-950 py-2.5 text-xs font-semibold text-ivory sm:col-span-2"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Track to Catalog
                  </button>
                </form>
              </div>

              <div className="rounded-3xl border border-navy-950/10 bg-white p-6 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-navy-950">Client Error Monitor</h2>
                {errors.length === 0 ? (
                  <p className="mt-4 text-sm text-emerald-700">Zero runtime errors recorded in this session.</p>
                ) : (
                  <ul className="mt-4 space-y-2 text-xs">
                    {errors.slice(0, 6).map((err) => (
                      <li key={err.id} className="rounded-xl bg-rose-50 p-3 text-rose-900">
                        <strong>{err.context}:</strong> {err.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </MainLayout>
  );
}
