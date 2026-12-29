export type OccasionSlug =
  | 'new-year'
  | 'birthday'
  | 'special-someone'
  | 'friendship'
  | 'anniversary'
  | 'proposal'
  | 'apology'
  | 'puzzle'
  | 'wedding'
  | 'mothers-day'
  | 'fathers-day'
  | 'graduation'
  | 'congratulations'
  | 'farewell'
  | 'memory-book'
  | 'virtual-gift-box'
  | 'personal-quiz'
  | 'travel-memories';

export type MusicLanguage = 'Hindi' | 'English';

export type OccasionMood =
  | 'celebration'
  | 'romantic'
  | 'friendship'
  | 'warm'
  | 'apology'
  | 'playful'
  | 'wedding'
  | 'milestone';

export type NewYearRelation = 'partner' | 'best-friend' | 'family' | 'someone-special';

export type ThemeStyleId =
  | 'midnight-velvet'
  | 'champagne-ivory'
  | 'rose-petal'
  | 'violet-twilight'
  | 'emerald-garden';

export type ExpiryDaysOption = 30 | 90 | 180 | 365;

export interface PhotoItem {
  id: string;
  url: string;
  caption: string;
  storagePath?: string;
  isPuzzleSelected?: boolean;
}

export interface MilestoneItem {
  id: string;
  date: string;
  title: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string];
  correctIndex: number;
  funNote: string;
}

export interface WeddingEventItem {
  id: string;
  title: string;
  time: string;
  venue: string;
}

export interface MusicSelection {
  enabled: boolean;
  language: MusicLanguage;
  trackId: string | null;
  trackTitle?: string;
  artist?: string;
  customUrl?: string;
  volume: number;
}

export interface GiftPrivacySettings {
  passwordProtected: boolean;
  passwordPlain?: string; // Only held transiently during publish; never persisted plaintext
  passwordHash?: string;
  expiryDays: ExpiryDaysOption;
  midnightUnlock: boolean;
  scheduledUnlockAt?: string;
}

export interface GiftThemeSettings {
  style: ThemeStyleId;
  accentParticles: boolean;
  handwritingFont: boolean;
  revealPace: 'gentle' | 'cinematic' | 'lively';
}

export interface OccasionMetadata {
  slug: OccasionSlug;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  category: 'Signature' | 'Celebration' | 'Heartfelt' | 'Interactive';
  mood: OccasionMood;
  maxPhotos: number;
  badgeText: string;
  accentGradient: string;
  highlights: string[];
  estimatedMinutes: number;
}

export interface GiftPayload {
  id: string;
  shareCode?: string;
  occasion: OccasionSlug;
  recipientName: string;
  senderName: string;
  headline: string;
  letter: string;
  photos: PhotoItem[];
  music: MusicSelection;
  theme: GiftThemeSettings;
  privacy: GiftPrivacySettings;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  storageMode: 'local' | 'supabase';
  isPublished: boolean;

  // Occasion-specific structured data
  birthday?: {
    age?: string;
    birthdayDate: string;
    cakeTheme: 'royal-chocolate' | 'strawberry-cream' | 'champagne-vanilla' | 'midnight-berry';
    cakeMessage: string;
    balloonMessages: [string, string, string, string, string];
  };
  specialSomeone?: {
    relationshipType: string;
    firstMeetingDate: string;
    vibe: 'poetic' | 'playful' | 'warm-nostalgic' | 'starry-night';
    arrowMessage?: string;
    reasons: string[];
    promises: string[];
    voiceNoteTranscript?: string;
  };
  friendship?: {
    friendshipType: string;
    startDate: string;
    personality: string;
    appreciationNotes: [string, string, string, string, string];
    friendshipRules: [string, string, string, string, string];
    puzzlePhotoIndex: number;
  };
  anniversary?: {
    anniversaryDate: string;
    firstMeetingDate: string;
    arrowMessage?: string;
    milestones: MilestoneItem[];
    reasons: string[];
    nextAnniversaryNote: string;
  };
  proposal?: {
    relationshipType: string;
    arrowMessage?: string;
    proposalQuestion: string;
    finalMessage: string;
    playfulPrompt: string;
  };
  apology?: {
    personalQuestion: string;
    closingPromise: string;
  };
  puzzle?: {
    difficulty: '3x3' | '4x4';
    secretMessage: string;
  };
  wedding?: {
    brideName: string;
    groomName: string;
    weddingDateTime: string;
    venueName: string;
    venueAddress: string;
    mapUrl: string;
    invitationTheme: 'royal-ivory' | 'midnight-gold' | 'rose-marigold';
    events: WeddingEventItem[];
  };
  newYear?: {
    recipientRelation?: NewYearRelation;
    targetYear: string;
    midnightHeadline: string;
    arrowMessage?: string;
    memoriesOfYear: string[];
    resolutions: [string, string, string];
    toastMessage: string;
    fortuneWishes: string[];
  };
  additional?: {
    subtitle?: string;
    eventDate?: string;
    locationOrSchool?: string;
    highlightPoints: string[];
    closingWish: string;
    quizQuestions?: QuizQuestion[];
    travelStops?: MilestoneItem[];
    giftBoxItems?: string[];
  };
}

export interface PublishedGiftRecord {
  id: string;
  share_code: string;
  occasion: OccasionSlug;
  recipient_name: string;
  sender_name: string;
  payload: GiftPayload;
  has_password: boolean;
  scheduled_unlock_at: string | null;
  expires_at: string;
  view_count: number;
  is_reported: boolean;
  created_at: string;
}

export interface WeddingRsvpRecord {
  id: string;
  giftId: string;
  guestName: string;
  attending: 'yes' | 'no' | 'maybe';
  guestsCount: number;
  note: string;
  createdAt: string;
}
