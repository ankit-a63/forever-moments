import type { MusicLanguage, OccasionMood, OccasionSlug } from '@/types/gift';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  language: MusicLanguage;
  occasions: OccasionSlug[];
  moods: OccasionMood[];
  durationLabel: string;
  recommended?: boolean;
  licenseNote: string;
  /** Local WAV/MP3 audio file served directly from /public/music/ */
  audioUrl?: string;
  synthPreset: {
    tempoBpm: number;
    scaleNotesHz: number[];
    chordProgression: number[][];
    timbre: 'piano-warm' | 'flute-silk' | 'strings-champagne' | 'folk-dholak-chime';
  };
}

/**
 * Expandable Smart Music Catalog using locally bundled WAV & MP3 audio tracks
 * for universal browser compatibility (Chrome, Edge, Firefox, Safari) with zero CORS failures.
 */
export const MUSIC_CATALOG: MusicTrack[] = [
  // ==================== HINDI ====================
  {
    id: 'hi-aankhon-mein-pyaar',
    title: 'Aankhon Mein Pyaar — Soulful Unplugged Hindi Love',
    artist: 'Forever Moments Acoustic · Original Ballad',
    language: 'Hindi',
    occasions: ['special-someone', 'anniversary', 'proposal', 'apology', 'birthday', 'new-year'],
    moods: ['romantic', 'apology', 'warm'],
    durationLabel: '0:27 (Loop)',
    recommended: true,
    licenseNote: 'Original Acoustic Guitar & Felt Piano Composition (WAV)',
    audioUrl: '/music/hindi-romantic-soul.wav',
    synthPreset: {
      tempoBpm: 72,
      scaleNotesHz: [293.66, 349.23, 392.0, 440.0, 466.16, 523.25],
      chordProgression: [
        [293.66, 349.23, 440.0],
        [233.08, 293.66, 349.23],
        [174.61, 220.0, 261.63],
        [261.63, 329.63, 392.0],
      ],
      timbre: 'piano-warm',
    },
  },
  {
    id: 'hi-janamdin-utsav',
    title: 'Janamdin Utsav — Happy Birthday Grand Piano',
    artist: 'Forever Moments Studio',
    language: 'Hindi',
    occasions: ['birthday', 'congratulations', 'virtual-gift-box'],
    moods: ['celebration', 'playful'],
    durationLabel: '0:18 (Loop)',
    recommended: true,
    licenseNote: 'Original Studio Arrangement (WAV)',
    audioUrl: '/music/happy-birthday-celebration.wav',
    synthPreset: {
      tempoBpm: 92,
      scaleNotesHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
      chordProgression: [
        [261.63, 329.63, 392.0],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66],
      ],
      timbre: 'flute-silk',
    },
  },
  {
    id: 'hi-dil-ki-baat',
    title: 'Mohabbatein Violin Romance (Original Dhun)',
    artist: 'Forever Moments Strings & Guitar',
    language: 'Hindi',
    occasions: ['special-someone', 'anniversary', 'proposal', 'birthday', 'new-year'],
    moods: ['romantic'],
    durationLabel: '0:26 (Loop)',
    recommended: true,
    licenseNote: 'Original Violin & Guitar Composition (WAV)',
    audioUrl: '/music/mohabbatein-violin-dhun.wav',
    synthPreset: {
      tempoBpm: 72,
      scaleNotesHz: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25],
      chordProgression: [
        [261.63, 311.13, 392.0],
        [207.65, 261.63, 311.13],
        [233.08, 293.66, 349.23],
        [196.0, 246.94, 293.66],
      ],
      timbre: 'strings-champagne',
    },
  },
  {
    id: 'hi-nocturne-romance',
    title: 'Dil Ki Baat — Romantic Solo Piano (Nocturne)',
    artist: 'Frédéric Chopin · Frank Levy',
    language: 'Hindi',
    occasions: ['special-someone', 'anniversary', 'proposal', 'apology', 'new-year'],
    moods: ['romantic', 'apology'],
    durationLabel: '4:30',
    recommended: true,
    licenseNote: 'Public Domain MP3 (Bundled Locally)',
    audioUrl: '/music/romantic-nocturne.mp3',
    synthPreset: {
      tempoBpm: 70,
      scaleNotesHz: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25],
      chordProgression: [
        [261.63, 311.13, 392.0],
        [207.65, 261.63, 311.13],
      ],
      timbre: 'piano-warm',
    },
  },
  {
    id: 'hi-sitare-yaadon-ke',
    title: 'Sitare Yaadon Ke — Cinematic Emotional Score',
    artist: 'Scott Buckley (CC-BY)',
    language: 'Hindi',
    occasions: ['mothers-day', 'fathers-day', 'memory-book', 'farewell', 'apology', 'birthday'],
    moods: ['warm', 'apology', 'romantic'],
    durationLabel: '3:20',
    recommended: true,
    licenseNote: 'Creative Commons MP3 (Bundled Locally)',
    audioUrl: '/music/scott-buckley-hymn.mp3',
    synthPreset: {
      tempoBpm: 74,
      scaleNotesHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33],
      chordProgression: [
        [293.66, 369.99, 440.0],
        [246.94, 293.66, 369.99],
      ],
      timbre: 'flute-silk',
    },
  },
  {
    id: 'hi-yaari-forever',
    title: 'Yaari Forever — Warm Acoustic Trail',
    artist: 'Jason Shaw · Audionautix (CC-BY)',
    language: 'Hindi',
    occasions: ['friendship', 'graduation', 'travel-memories', 'personal-quiz', 'puzzle', 'new-year'],
    moods: ['friendship', 'playful', 'milestone'],
    durationLabel: '2:55',
    recommended: true,
    licenseNote: 'Creative Commons MP3 (Bundled Locally)',
    audioUrl: '/music/redwood-trail.mp3',
    synthPreset: {
      tempoBpm: 88,
      scaleNotesHz: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33],
      chordProgression: [
        [293.66, 369.99, 440.0],
        [220.0, 277.18, 329.63],
      ],
      timbre: 'piano-warm',
    },
  },

  // ==================== ENGLISH ====================
  {
    id: 'en-champagne-candles',
    title: 'Happy Birthday Celebration (Grand Piano)',
    artist: 'Forever Moments Studio',
    language: 'English',
    occasions: ['birthday', 'congratulations', 'graduation', 'virtual-gift-box'],
    moods: ['celebration', 'milestone'],
    durationLabel: '0:18 (Loop)',
    recommended: true,
    licenseNote: 'Original Studio Arrangement (WAV)',
    audioUrl: '/music/happy-birthday-celebration.wav',
    synthPreset: {
      tempoBpm: 92,
      scaleNotesHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
      chordProgression: [
        [261.63, 329.63, 392.0],
        [196.0, 246.94, 293.66],
      ],
      timbre: 'piano-warm',
    },
  },
  {
    id: 'en-velvet-horizon',
    title: 'Nocturne in E-Flat Major (Romantic Piano)',
    artist: 'Frédéric Chopin · Frank Levy',
    language: 'English',
    occasions: ['anniversary', 'special-someone', 'proposal', 'wedding', 'new-year'],
    moods: ['romantic', 'wedding'],
    durationLabel: '4:30',
    recommended: true,
    licenseNote: 'Public Domain MP3 (Bundled Locally)',
    audioUrl: '/music/romantic-nocturne.mp3',
    synthPreset: {
      tempoBpm: 70,
      scaleNotesHz: [220.0, 246.94, 277.18, 329.63, 369.99, 440.0],
      chordProgression: [
        [220.0, 277.18, 329.63],
        [185.0, 220.0, 277.18],
      ],
      timbre: 'strings-champagne',
    },
  },
  {
    id: 'en-polaroid-laughter',
    title: 'Redwood Trail (Warm Acoustic Guitar)',
    artist: 'Jason Shaw (CC-BY)',
    language: 'English',
    occasions: ['friendship', 'puzzle', 'personal-quiz', 'travel-memories', 'memory-book'],
    moods: ['friendship', 'playful'],
    durationLabel: '2:55',
    recommended: true,
    licenseNote: 'Creative Commons MP3 (Bundled Locally)',
    audioUrl: '/music/redwood-trail.mp3',
    synthPreset: {
      tempoBpm: 88,
      scaleNotesHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
      chordProgression: [
        [174.61, 220.0, 261.63],
        [261.63, 329.63, 392.0],
      ],
      timbre: 'piano-warm',
    },
  },
  {
    id: 'en-quiet-grace',
    title: 'Hymn of Warmth (Cinematic Piano & Strings)',
    artist: 'Scott Buckley (CC-BY)',
    language: 'English',
    occasions: ['apology', 'mothers-day', 'fathers-day', 'farewell'],
    moods: ['apology', 'warm'],
    durationLabel: '3:20',
    recommended: true,
    licenseNote: 'Creative Commons MP3 (Bundled Locally)',
    audioUrl: '/music/scott-buckley-hymn.mp3',
    synthPreset: {
      tempoBpm: 66,
      scaleNotesHz: [261.63, 293.66, 311.13, 392.0, 415.3, 523.25],
      chordProgression: [
        [261.63, 311.13, 392.0],
        [207.65, 261.63, 311.13],
      ],
      timbre: 'piano-warm',
    },
  },
];

export function filterMusicForOccasion(
  catalog: MusicTrack[],
  language: MusicLanguage,
  occasion: OccasionSlug,
  mood: OccasionMood,
  searchQuery = '',
): MusicTrack[] {
  const q = searchQuery.trim().toLowerCase();
  const byLanguage = catalog.filter((t) => t.language === language);

  const scored = byLanguage
    .map((track) => {
      let score = 0;
      if (track.occasions.includes(occasion)) score += 10;
      if (track.moods.includes(mood)) score += 4;
      if (track.recommended) score += 2;
      return { track, score };
    })
    .filter(({ track }) => {
      if (!q) return true;
      return (
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        track.occasions.some((o) => o.includes(q))
      );
    })
    .sort((a, b) => b.score - a.score);

  return scored.map((s) => s.track);
}
