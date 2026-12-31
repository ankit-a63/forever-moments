import { useEffect, useState } from 'react';
import { Check, Link2, Music2, Pause, Play, Search, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { MusicLanguage, MusicSelection, OccasionSlug } from '@/types/gift';
import { OCCASION_MAP } from '@/data/occasions';
import { filterMusicForOccasion } from '@/music/catalog';
import { audioEngine } from '@/music/audioEngine';
import { getMergedMusicCatalog } from '@/services/giftService';
import { validateExternalMusicUrl } from '@/utils/security';

interface SmartMusicSelectorProps {
  occasion: OccasionSlug;
  value: MusicSelection;
  onChange: (next: MusicSelection) => void;
}

const LANGUAGES: MusicLanguage[] = ['Hindi', 'English'];

export function SmartMusicSelector({ occasion, value, onChange }: SmartMusicSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(() => {
    const st = audioEngine.getStatus();
    return st.isPlaying ? st.trackId : null;
  });
  const [linkError, setLinkError] = useState<string | null>(null);

  const activeLanguage: MusicLanguage = value.language === 'English' ? 'English' : 'Hindi';
  const meta = OCCASION_MAP[occasion];
  const catalog = getMergedMusicCatalog();
  const filteredTracks = filterMusicForOccasion(
    catalog,
    activeLanguage,
    occasion,
    meta.mood,
    searchQuery,
  );

  useEffect(() => {
    return audioEngine.subscribe(() => {
      const st = audioEngine.getStatus();
      setPlayingTrackId(st.isPlaying ? st.trackId : null);
    });
  }, []);

  useEffect(() => {
    audioEngine.setVolume(value.volume ?? 0.7);
  }, [value.volume]);

  useEffect(() => {
    return () => {
      audioEngine.stop(false);
    };
  }, []);

  async function togglePreview(trackId: string) {
    if (playingTrackId === trackId) {
      audioEngine.stop(true);
      setPlayingTrackId(null);
      return;
    }
    const track = catalog.find((t) => t.id === trackId);
    if (!track) return;
    try {
      await audioEngine.playTrack(track, { loop: false, maxDurationMs: 28000 });
      setPlayingTrackId(trackId);
    } catch {
      setPlayingTrackId(null);
    }
  }

  function handleSelectTrack(trackId: string) {
    const track = catalog.find((t) => t.id === trackId);
    if (!track) return;
    setLinkError(null);
    onChange({
      ...value,
      enabled: true,
      trackId: track.id,
      trackTitle: track.title,
      artist: track.artist,
      customUrl: '',
    });
  }

  function handleCustomUrlChange(url: string) {
    const check = validateExternalMusicUrl(url);
    if (!check.valid) {
      setLinkError(check.reason ?? 'Invalid music URL.');
    } else {
      setLinkError(null);
    }
    onChange({
      ...value,
      enabled: true,
      trackId: url.trim() ? null : value.trackId,
      customUrl: url,
      trackTitle: url.trim() ? 'Permitted Music Link' : value.trackTitle,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-brand/35 bg-ivory p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-brand">
            Smart Mood Match · {meta.shortTitle}
          </p>
          <p className="mt-0.5 text-sm text-navy-800/80">
            Showing {activeLanguage} tracks curated automatically for your {meta.title.toLowerCase()}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.stop();
            setPlayingTrackId(null);
            onChange({ ...value, enabled: !value.enabled });
          }}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
            value.enabled
              ? 'border border-navy-950/15 bg-white text-navy-950 hover:bg-rose-soft/30'
              : 'bg-navy-950 text-ivory'
          }`}
        >
          {value.enabled ? <VolumeX className="h-3.5 w-3.5" /> : <Music2 className="h-3.5 w-3.5" />}
          {value.enabled ? 'Turn Music Off (No Music)' : 'Enable Background Music'}
        </button>
      </div>

      {value.enabled && (
        <>
          {/* Language Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="tablist" aria-label="Music language" className="inline-flex rounded-full border border-navy-950/15 bg-ivory p-1">
              {LANGUAGES.map((lang) => {
                const active = activeLanguage === lang;
                return (
                  <button
                    key={lang}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => {
                      const nextTracks = filterMusicForOccasion(catalog, lang, occasion, meta.mood, '');
                      const topTrack = nextTracks[0];
                      onChange({
                        ...value,
                        language: lang,
                        trackId: !value.customUrl && topTrack ? topTrack.id : value.trackId,
                        trackTitle: !value.customUrl && topTrack ? topTrack.title : value.trackTitle,
                        artist: !value.customUrl && topTrack ? topTrack.artist : value.artist,
                      });
                    }}
                    className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                      active ? 'bg-navy-950 text-ivory shadow-sm' : 'text-navy-800/75 hover:text-navy-950'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-800/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeLanguage} tracks...`}
                aria-label="Search music tracks"
                className="w-full rounded-full border border-navy-950/15 bg-white py-2 pl-9 pr-4 text-sm text-navy-950"
              />
            </div>
          </div>

          {/* Track List */}
          <div className="space-y-2.5">
            {filteredTracks.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-navy-950/20 p-6 text-center text-sm text-navy-800/70">
                No tracks matched “{searchQuery}”. Clear the search or paste a permitted link below.
              </p>
            ) : (
              filteredTracks.map((track) => {
                const isSelected = value.trackId === track.id;
                const isPlaying = playingTrackId === track.id;
                const isOccasionMatch = track.occasions.includes(occasion);

                return (
                  <div
                    key={track.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                      isSelected
                        ? 'border-violet-brand bg-violet-brand/5 shadow-sm'
                        : 'border-navy-950/10 bg-white hover:border-gold-brand'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => void togglePreview(track.id)}
                        aria-label={isPlaying ? `Pause ${track.title}` : `Preview ${track.title}`}
                        className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-950 text-gold-soft transition hover:bg-violet-brand"
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-navy-950">{track.title}</span>
                          {isOccasionMatch && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft/45 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-950">
                              <Sparkles className="h-2.5 w-2.5" /> Recommended
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-navy-800/70">
                          {track.artist} · {track.language} · {track.durationLabel} · {track.licenseNote}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectTrack(track.id)}
                      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                        isSelected
                          ? 'bg-violet-brand text-white'
                          : 'border border-navy-950/15 bg-ivory text-navy-950 hover:bg-navy-950 hover:text-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      {isSelected ? 'Selected' : 'Select Song'}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Volume + Permitted External Link */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-navy-950/10 bg-ivory p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="music-volume" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-800">
                <Volume2 className="h-4 w-4 text-violet-brand" />
                Default Playback Volume ({Math.round((value.volume ?? 0.7) * 100)}%)
              </label>
              <input
                id="music-volume"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={value.volume ?? 0.7}
                onChange={(e) => onChange({ ...value, volume: Number(e.target.value) })}
                className="mt-3 w-full accent-[#5B3E96]"
              />
            </div>

            <div>
              <label htmlFor="custom-music-url" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-navy-800">
                <Link2 className="h-4 w-4 text-violet-brand" />
                Or Paste Permitted YouTube / Spotify / MP3 Link
              </label>
              <input
                id="custom-music-url"
                type="url"
                value={value.customUrl ?? ''}
                onChange={(e) => handleCustomUrlChange(e.target.value)}
                placeholder="https://open.spotify.com/track/... or YouTube link"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                className="mt-2 w-full rounded-xl border border-navy-950/15 bg-white px-3.5 py-2 text-sm text-navy-950"
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#5E535D]">
                1-Tap Hindi Romantic YouTube Presets:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[
                  { label: 'Tum Hi Ho (Arijit)', url: 'https://www.youtube.com/watch?v=Umqb9KENgmk' },
                  { label: 'Kesariya (Arijit)', url: 'https://www.youtube.com/watch?v=BddP6PYo2gs' },
                  { label: 'Tera Ban Jaunga', url: 'https://www.youtube.com/watch?v=Qdz5n1Xe5Qo' },
                ].map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => {
                      audioEngine.stop(true);
                      setLinkError(null);
                      onChange({
                        ...value,
                        enabled: true,
                        trackId: null,
                        customUrl: preset.url,
                        trackTitle: `${preset.label} (YouTube)`,
                      });
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      value.customUrl === preset.url
                        ? 'border-violet-brand bg-violet-brand text-white'
                        : 'border-navy-950/15 bg-white text-navy-950 hover:border-violet-brand'
                    }`}
                  >
                    ▶ {preset.label}
                  </button>
                ))}
              </div>
              {linkError && <p className="mt-1 text-xs font-medium text-rose-700">{linkError}</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
