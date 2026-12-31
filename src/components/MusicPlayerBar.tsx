import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Music2, Pause, Play, Square, Volume2, VolumeX } from 'lucide-react';
import type { MusicSelection, OccasionSlug } from '@/types/gift';
import { OCCASION_MAP } from '@/data/occasions';
import { filterMusicForOccasion } from '@/music/catalog';
import { getMergedMusicCatalog } from '@/services/giftService';
import { audioEngine } from '@/music/audioEngine';
import { validateExternalMusicUrl } from '@/utils/security';

interface MusicPlayerBarProps {
  music: MusicSelection;
  occasion: OccasionSlug;
  curtainOpen?: boolean;
  onUserPlaybackChange?: (playing: boolean) => void;
}

export function MusicPlayerBar({
  music,
  occasion,
  curtainOpen = true,
  onUserPlaybackChange,
}: MusicPlayerBarProps) {
  const [engineStatus, setEngineStatus] = useState(() => audioEngine.getStatus());
  const [volume, setVolume] = useState(music.volume ?? 0.78);
  const [embedOpen, setEmbedOpen] = useState(false);

  const meta = OCCASION_MAP[occasion];
  const catalog = getMergedMusicCatalog();
  const track =
    catalog.find((t) => t.id === music.trackId) ??
    filterMusicForOccasion(catalog, music.language, occasion, meta.mood)[0] ??
    catalog[0];

  const externalCheck = music.customUrl ? validateExternalMusicUrl(music.customUrl) : { valid: false };

  useEffect(() => {
    return audioEngine.subscribe(() => {
      setEngineStatus(audioEngine.getStatus());
    });
  }, []);

  useEffect(() => {
    if (!curtainOpen) {
      setEmbedOpen(false);
    }
  }, [curtainOpen]);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    return () => {
      audioEngine.stop(false);
    };
  }, []);

  if (!music.enabled) {
    return null;
  }

  const playing = engineStatus.isPlaying || embedOpen;

  async function startPlayback() {
    onUserPlaybackChange?.(true);
    try {
      if (externalCheck.valid && (externalCheck.provider === 'youtube' || externalCheck.provider === 'spotify')) {
        setEmbedOpen(true);
        return;
      }
      await audioEngine.unlockAndPlayGiftMusic(music, occasion, meta.mood, catalog, { loop: true });
    } catch {
      // Ignored if browser blocks un-gestured play
    }
  }

  function togglePlayback() {
    if (playing) {
      onUserPlaybackChange?.(false);
      audioEngine.stop(true);
      setEmbedOpen(false);
    } else {
      void startPlayback();
    }
  }

  const label =
    music.customUrl && externalCheck.valid
      ? music.trackTitle || 'Romantic Music Link'
      : track
        ? `${track.title} · ${track.language}`
        : 'Romantic Soundtrack';

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {embedOpen && externalCheck.valid && externalCheck.embedUrl && (
        <div className="overflow-hidden rounded-2xl border border-[#D8B467]/50 bg-[#181728] p-2 shadow-2xl">
          <iframe
            title="Embedded gift music"
            src={
              externalCheck.provider === 'youtube'
                ? `${externalCheck.embedUrl}?autoplay=1&rel=0`
                : externalCheck.embedUrl
            }
            className="h-24 w-72 max-w-[82vw] rounded-xl border-0"
            allow="autoplay; encrypted-media"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        </div>
      )}

      <div className="flex items-center gap-2.5 rounded-full border border-[#D8B467]/50 bg-[#1A0F1E]/92 px-3.5 py-2 text-[#FAF6F0] shadow-[0_14px_34px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? 'Pause music' : 'Play music'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ED185F] to-[#D8B467] text-white shadow transition hover:scale-105"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
        </button>

        {playing && (
          <button
            type="button"
            onClick={() => {
              onUserPlaybackChange?.(false);
              audioEngine.stop(true);
              setEmbedOpen(false);
            }}
            aria-label="Stop music"
            title="Band Karein (Stop Music)"
            className="inline-flex h-8 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-[#F2DFB1] transition hover:bg-[#ED185F] hover:text-white"
          >
            <Square className="h-3 w-3 fill-current" />
            <span className="hidden xs:inline">Stop</span>
          </button>
        )}

        <div className="hidden max-w-[200px] sm:block">
          <p className="truncate text-xs font-bold text-white">{label}</p>
          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#F2DFB1]">
            {playing ? (
              <span className="inline-flex items-end gap-0.5 h-2.5">
                {[0, 1, 2].map((bar) => (
                  <motion.span
                    key={bar}
                    animate={{ height: ['35%', '100%', '45%'] }}
                    transition={{ duration: 0.65 + bar * 0.15, repeat: Infinity }}
                    className="w-0.5 rounded-full bg-[#F2DFB1]"
                  />
                ))}
              </span>
            ) : (
              <Music2 className="h-3 w-3" />
            )}
            <span>{playing ? 'Romantic Soundtrack Playing' : 'Tap play for music'}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pl-1">
          <button
            type="button"
            onClick={() => setVolume((v) => (v > 0 ? 0 : 0.78))}
            aria-label={volume === 0 ? 'Unmute volume' : 'Mute volume'}
            className="text-white/80 hover:text-[#F2DFB1]"
          >
            {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Music volume"
            className="h-1.5 w-14 accent-[#ED185F]"
          />
        </div>
      </div>
    </div>
  );
}
