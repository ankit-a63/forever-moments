import type { GiftPayload, NewYearRelation, OccasionMetadata, OccasionSlug } from '@/types/gift';
import { addDaysIso } from '@/utils/dates';
import { MUSIC_CATALOG, filterMusicForOccasion } from '@/music/catalog';

export const NEW_YEAR_RELATION_PRESETS: Record<
  NewYearRelation,
  {
    label: string;
    badge: string;
    midnightHeadline: string;
    arrowMessage?: string;
    memoriesOfYear: string[];
    resolutions: [string, string, string];
    toastMessage: string;
    fortuneWishes: string[];
  }
> = {
  partner: {
    label: 'Partner / Love (GF / BF)',
    badge: 'Romantic Love Edition ♥',
    midnightHeadline: 'Every year gets sweeter because I enter it holding your hand ♥',
    arrowMessage: 'My very first 2027 wish is always you ♥',
    memoriesOfYear: [
      'Every late-night talk that made the whole world feel quiet.',
      'Your smile that turned my toughest days completely golden.',
      'Falling even more in love with the little things you do.',
    ],
    resolutions: [
      'More sunset drives, cozy dates & stolen hugs in 2027',
      'Never going to sleep upset — always choosing us first',
      'Turning every ordinary weekend into a favorite memory together',
    ],
    toastMessage: 'Here is to 365 more days of loving you louder than yesterday ♥',
    fortuneWishes: [
      'Candlelight Roof Dinner & Long Midnight Drive',
      'Surprise Handwritten Notes Every Month',
      'Unbreakable Trust & Endless Warm Hugs',
      'Our Best Trip Together Yet in 2027',
    ],
  },
  'best-friend': {
    label: 'Best Friend / Dost',
    badge: 'Yaari & Chaos Edition',
    midnightHeadline: 'New year, same unstoppable duo — let us own 2027!',
    memoriesOfYear: [
      'Laughing over nothing at 2 AM when we should have been asleep.',
      'Turning worst days into hilarious core memories.',
      'Always having each other’s back without even asking.',
    ],
    resolutions: [
      'Finally taking that trip that keeps dying in the group chat',
      'Zero fake friends, 100% real loyalty & good food',
      'Bigger wins and celebrating every single one together',
    ],
    toastMessage: 'Cheers to another year of chaos, loyalty & inside jokes!',
    fortuneWishes: [
      'Spontaneous Road Trip Unlocked',
      '2 AM Maggi & Unlimited Chai Treat',
      'Massive Career Glow-Up in 2027',
      'Zero Stress, Only Good Vibes',
    ],
  },
  family: {
    label: 'Family / Parents / Sibling',
    badge: 'Warmth & Blessings Edition',
    midnightHeadline: 'Thank you for being my strength & home — Happy New Year 2027!',
    memoriesOfYear: [
      'Your constant support and quiet sacrifices behind every step.',
      'Festivals, laughter at the dinner table, and endless warmth.',
      'Feeling safe and loved no matter what the year brought.',
    ],
    resolutions: [
      'Always wishing you glowing health, peace & smiles in 2027',
      'More family dinners, celebrations & quality time together',
      'Making you proud in every chapter ahead',
    ],
    toastMessage: 'With deepest gratitude and love — may 2027 bless our family richly!',
    fortuneWishes: [
      'Abundant Health & Peaceful Mornings',
      'Home Filled With Laughter & Joy',
      'Success & Grace in Every Endeavor',
      'Golden Family Memories All Year',
    ],
  },
  'someone-special': {
    label: 'Someone Special / Crush',
    badge: 'Midnight Sparkle Edition',
    midnightHeadline: 'Here is to bright beginnings & unforgettable smiles in 2027!',
    memoriesOfYear: [
      'Meeting and sharing conversations that lingered all day.',
      'Little moments that brightened up this whole year.',
      'Hoping the coming year brings even more reasons to smile.',
    ],
    resolutions: [
      'More genuine conversations & sweet surprises in 2027',
      'Chasing bold dreams without fear or hesitation',
      'Peaceful mornings and happy memories every single month',
    ],
    toastMessage: 'Cheers to a radiant 2027 — keep shining just the way you do ✨',
    fortuneWishes: [
      'Golden Opportunities & Lucky Breaks',
      'Coffee Catch-Ups & Good Music',
      'Dreams Turning Real Right on Time',
      'Pure Happiness All 12 Months',
    ],
  },
};

export const OCCASIONS: OccasionMetadata[] = [
  {
    slug: 'new-year',
    title: 'New Year 2027 Surprise',
    shortTitle: 'New Year 2027',
    tagline: 'Launch midnight fireworks, clink glasses, spin a blessing wheel & seal a 2027 note.',
    description:
      'Ring in the New Year with an interactive tap-to-launch fireworks sky, live midnight countdown, 3D champagne toast & sky lantern, year-in-review Polaroids, a spinning 2027 blessing wheel, and your sealed letter.',
    category: 'Signature',
    mood: 'celebration',
    maxPhotos: 5,
    badgeText: 'New Year 2027',
    accentGradient: 'from-[#0B1021] via-[#5B3E96] to-[#D8B467]',
    highlights: [
      'Touch-and-hold Heartbeat Sync + midnight fireworks sky',
      'Spotify-Wrapped style 2026 Year-in-Review story deck',
      'Playful Catch-the-YES dodging mini-game + 3D flippable Polaroids',
      'Gold foil scratch-off secret voucher & 2027 love capsule',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'birthday',
    title: 'Birthday Surprise',
    shortTitle: 'Birthday',
    tagline: 'Light candles, pop wish balloons & cut a virtual cake together.',
    description:
      'An unforgettable multi-stage birthday celebration with gift unboxing, interactive candle wishes, cake cutting, five poppable wish balloons, photo memories, and a handwritten birthday letter.',
    category: 'Signature',
    mood: 'celebration',
    maxPhotos: 5,
    badgeText: 'Most Loved',
    accentGradient: 'from-[#5B3E96] via-[#E89BAE] to-[#D8B467]',
    highlights: [
      'Interactive candle lighting & cake cutting',
      '5 poppable wish balloons with secret notes',
      'Optional midnight unlock countdown',
      'Handwriting-style letter & confetti finale',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'special-someone',
    title: 'Special Someone',
    shortTitle: 'Girlfriend / Boyfriend',
    tagline: 'A multi-room story of your memories, promises & shared moments.',
    description:
      'Take your partner through a romantic multi-room journey featuring a memory restoration puzzle, floating reason cards, a sealed letter with optional voice narration, and heartfelt promises.',
    category: 'Signature',
    mood: 'romantic',
    maxPhotos: 5,
    badgeText: 'Romantic Story',
    accentGradient: 'from-[#7C5CBF] via-[#E89BAE] to-[#F4C2CE]',
    highlights: [
      'Multi-room interactive keepsake',
      'Memory photo restoration puzzle',
      'Sealed letter with optional speech narration',
      'Interactive promises checklist & day counter',
    ],
    estimatedMinutes: 5,
  },
  {
    slug: 'friendship',
    title: 'Friendship Museum',
    shortTitle: 'Best Friend',
    tagline: 'Nine curated rooms honoring your favorite memories & inside jokes.',
    description:
      'Invite your best friend into a nine-room interactive museum with door reveals, photo puzzle restoration, appreciation exhibits, friendship rules, finger-drawn signature, and a keepsake certificate.',
    category: 'Signature',
    mood: 'friendship',
    maxPhotos: 4,
    badgeText: '9-Room Museum',
    accentGradient: 'from-[#131A35] via-[#5B3E96] to-[#D8B467]',
    highlights: [
      'Nine-room interactive museum tour',
      'Curated photo puzzle & appreciation notes',
      'Custom 5-rule friendship charter',
      'Canvas finger-signature & certificate',
    ],
    estimatedMinutes: 5,
  },
  {
    slug: 'anniversary',
    title: 'Anniversary Keepsake',
    shortTitle: 'Anniversary',
    tagline: 'Relive every milestone with a live relationship counter & ring reveal.',
    description:
      'Celebrate another year together with a cinematic timeline, live relationship duration counter, milestone cards, interactive ring reveal, sealed love letter, and a note for your next anniversary.',
    category: 'Signature',
    mood: 'romantic',
    maxPhotos: 5,
    badgeText: 'Milestone Timeline',
    accentGradient: 'from-[#0B1021] via-[#5B3E96] to-[#EED59B]',
    highlights: [
      'Live years, days & seconds counter',
      'Animated milestone timeline & photo deck',
      'Interactive golden ring reveal',
      'Next-anniversary time capsule note',
    ],
    estimatedMinutes: 5,
  },
  {
    slug: 'proposal',
    title: 'Proposal & Love Surprise',
    shortTitle: 'Proposal',
    tagline: 'Build gentle suspense toward the question they will never forget.',
    description:
      'A cinematic heart-led reveal leading to your custom question with interactive Yes and Maybe Later choices, respectful responses, photo memories, and celebratory confetti.',
    category: 'Heartfelt',
    mood: 'romantic',
    maxPhotos: 4,
    badgeText: 'Cinematic Reveal',
    accentGradient: 'from-[#5B3E96] via-[#E89BAE] to-[#FAF6F0]',
    highlights: [
      'Suspenseful chapter-by-chapter buildup',
      'Custom or curated heartfelt question',
      'Interactive response buttons & celebration',
      'Final keepsake message & photo collage',
    ],
    estimatedMinutes: 3,
  },
  {
    slug: 'apology',
    title: 'Sincere Apology',
    shortTitle: 'Apology',
    tagline: 'An honest, gentle space to say I am sorry with warmth and care.',
    description:
      'Open with calm empathy, a wax-sealed envelope, a handwritten apology letter, shared photo deck, and respectful response buttons so they feel heard without pressure.',
    category: 'Heartfelt',
    mood: 'apology',
    maxPhotos: 4,
    badgeText: 'Gentle & Respectful',
    accentGradient: 'from-[#1E2749] via-[#7C5CBF] to-[#F4C2CE]',
    highlights: [
      'Calm, pressure-free emotional opening',
      'Animated wax-sealed envelope & letter',
      'Shared memory photo deck',
      'Respectful reply & promise closing',
    ],
    estimatedMinutes: 3,
  },
  {
    slug: 'puzzle',
    title: 'Interactive Photo Puzzle',
    shortTitle: 'Photo Puzzle',
    tagline: 'Turn a treasured photograph into a 3x3 or 4x4 puzzle hiding a secret note.',
    description:
      'A tactile HTML5 Canvas puzzle supporting drag, tap-swap, touch gestures, move counter, live timer, hold-to-peek preview, and a hidden message unlocked upon completion.',
    category: 'Interactive',
    mood: 'playful',
    maxPhotos: 1,
    badgeText: '3x3 & 4x4 Canvas',
    accentGradient: 'from-[#0B1021] via-[#7C5CBF] to-[#D8B467]',
    highlights: [
      'Smooth 3x3 & 4x4 Canvas tile puzzle',
      'Touch & pointer tap/drag support',
      'Hold-to-peek, move counter & live timer',
      'Unlocks hidden message on completion',
    ],
    estimatedMinutes: 3,
  },
  {
    slug: 'wedding',
    title: 'Wedding Invitation',
    shortTitle: 'Wedding Invite',
    tagline: 'A royal digital wedding suite with schedule, countdown, gallery & RSVP.',
    description:
      'Invite loved ones with curated invitation themes, bride and groom story, ceremony timeline, live countdown, Google Maps venue link, gallery, music, and interactive RSVP.',
    category: 'Celebration',
    mood: 'wedding',
    maxPhotos: 5,
    badgeText: 'Includes RSVP',
    accentGradient: 'from-[#D8B467] via-[#E89BAE] to-[#5B3E96]',
    highlights: [
      'Ceremony schedule & live countdown',
      'Venue details with direct map link',
      'Working guest RSVP form',
      'Multiple luxury invitation themes',
    ],
    estimatedMinutes: 5,
  },
  {
    slug: 'mothers-day',
    title: "Mother's Day Tribute",
    shortTitle: "Mother's Day",
    tagline: 'Honor Mom with gratitude cards, treasured photos & a warm letter.',
    description:
      'A serene tribute crafted to thank Mom with interactive gratitude petals, family photo gallery, and a heartfelt letter.',
    category: 'Heartfelt',
    mood: 'warm',
    maxPhotos: 5,
    badgeText: 'Gratitude',
    accentGradient: 'from-[#E89BAE] via-[#D8B467] to-[#FAF6F0]',
    highlights: [
      'Interactive gratitude petals reveal',
      'Curated family photo showcase',
      'Handwritten tribute letter',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'fathers-day',
    title: "Father's Day Tribute",
    shortTitle: "Father's Day",
    tagline: 'Celebrate Dad with timeless lessons, shared moments & appreciation.',
    description:
      'A classic navy-and-gold tribute highlighting Dad’s wisdom, proudest memories, photo album, and personal thank-you letter.',
    category: 'Heartfelt',
    mood: 'warm',
    maxPhotos: 5,
    badgeText: 'Tribute',
    accentGradient: 'from-[#0B1021] via-[#1E2749] to-[#D8B467]',
    highlights: [
      'Interactive wisdom & memory cards',
      'Classic editorial photo gallery',
      'Personal thank-you letter',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'graduation',
    title: 'Graduation Milestone',
    shortTitle: 'Graduation',
    tagline: 'Toss the cap digitally and celebrate years of dedication.',
    description:
      'Celebrate a graduate with an interactive cap-toss moment, achievement highlights, campus photos, and proud wishes for what comes next.',
    category: 'Celebration',
    mood: 'milestone',
    maxPhotos: 5,
    badgeText: 'Milestone',
    accentGradient: 'from-[#131A35] via-[#5B3E96] to-[#EED59B]',
    highlights: [
      'Interactive graduation cap celebration',
      'Academic milestone highlights',
      'Confetti salute & future wishes',
    ],
    estimatedMinutes: 3,
  },
  {
    slug: 'congratulations',
    title: 'Congratulations Celebration',
    shortTitle: 'Congratulations',
    tagline: 'Toast a promotion, new home, exam success, or big leap forward.',
    description:
      'An uplifting interactive toast with sparkle reveals, milestone spotlights, photo memories, and celebratory music.',
    category: 'Celebration',
    mood: 'celebration',
    maxPhotos: 4,
    badgeText: 'Celebration',
    accentGradient: 'from-[#D8B467] via-[#7C5CBF] to-[#E89BAE]',
    highlights: [
      'Interactive champagne toast sparkler',
      'Milestone spotlight cards',
      'Confetti finale & gallery',
    ],
    estimatedMinutes: 3,
  },
  {
    slug: 'farewell',
    title: 'Farewell & New Beginnings',
    shortTitle: 'Farewell',
    tagline: 'Send someone off with shared memories, signatures & warm wishes.',
    description:
      'Turn a bittersweet goodbye into a lasting digital memory book filled with favorite moments, wishes, and photos.',
    category: 'Heartfelt',
    mood: 'warm',
    maxPhotos: 5,
    badgeText: 'Send-Off',
    accentGradient: 'from-[#1E2749] via-[#5B3E96] to-[#E89BAE]',
    highlights: [
      'Memory lantern release interaction',
      'Farewell notes & photo reel',
      'Warm send-off letter',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'memory-book',
    title: 'Digital Memory Book',
    shortTitle: 'Memory Book',
    tagline: 'A page-turning digital keepsake album for any meaningful chapter.',
    description:
      'Flip through custom editorial chapters pairing photographs, captions, and reflections in an heirloom-style viewer.',
    category: 'Interactive',
    mood: 'warm',
    maxPhotos: 6,
    badgeText: 'Flipbook',
    accentGradient: 'from-[#5B3E96] via-[#D8B467] to-[#FAF6F0]',
    highlights: [
      'Page-turning keepsake chapters',
      'Editorial photo & caption spreads',
      'Ambient music accompaniment',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'virtual-gift-box',
    title: 'Virtual Gift Box',
    shortTitle: 'Gift Box',
    tagline: 'Unwrap layered ribbons and reveal tokens of love inside.',
    description:
      'They untie the satin ribbon, lift the lid, and unwrap individual surprise tokens, photos, and your hidden note.',
    category: 'Interactive',
    mood: 'playful',
    maxPhotos: 4,
    badgeText: 'Unbox Layers',
    accentGradient: 'from-[#E89BAE] via-[#5B3E96] to-[#D8B467]',
    highlights: [
      '3-step interactive ribbon & lid unbox',
      'Collectible virtual gift tokens',
      'Photo gallery & final letter',
    ],
    estimatedMinutes: 3,
  },
  {
    slug: 'personal-quiz',
    title: 'Personal Memory Quiz',
    shortTitle: 'Memory Quiz',
    tagline: 'Test how well they remember your story with a playful quiz.',
    description:
      'Create custom multiple-choice trivia questions about shared memories, track their score live, and unlock a secret reward letter.',
    category: 'Interactive',
    mood: 'playful',
    maxPhotos: 4,
    badgeText: 'Interactive Quiz',
    accentGradient: 'from-[#5B3E96] via-[#7C5CBF] to-[#E89BAE]',
    highlights: [
      'Custom trivia questions & fun facts',
      'Live score & reaction reveals',
      'Unlocks reward gallery & letter',
    ],
    estimatedMinutes: 4,
  },
  {
    slug: 'travel-memories',
    title: 'Travel Memories Journal',
    shortTitle: 'Travel Journal',
    tagline: 'Pin every destination, passport stamp & sunset photo on one journey.',
    description:
      'Document a trip or shared adventures with interactive destination stops, passport stamp animations, photo postcards, and story notes.',
    category: 'Interactive',
    mood: 'warm',
    maxPhotos: 6,
    badgeText: 'Passport Stamps',
    accentGradient: 'from-[#0B1021] via-[#7C5CBF] to-[#D8B467]',
    highlights: [
      'Interactive destination passport stops',
      'Postcard photo viewer',
      'Trip highlights & closing note',
    ],
    estimatedMinutes: 4,
  },
];

export const OCCASION_MAP: Record<OccasionSlug, OccasionMetadata> = OCCASIONS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<OccasionSlug, OccasionMetadata>,
);

export function createDefaultGiftPayload(occasion: OccasionSlug): GiftPayload {
  const now = new Date().toISOString();
  const todayDate = now.slice(0, 10);
  const meta = OCCASION_MAP[occasion];

  const defaultTrack = filterMusicForOccasion(MUSIC_CATALOG, 'Hindi', occasion, meta.mood)[0];

  const base: GiftPayload = {
    id: crypto.randomUUID(),
    occasion,
    recipientName: '',
    senderName: '',
    headline: meta.title,
    letter: '',
    photos: [],
    music: {
      enabled: true,
      language: 'Hindi',
      trackId: defaultTrack?.id ?? null,
      trackTitle: defaultTrack?.title,
      artist: defaultTrack?.artist,
      volume: 0.78,
    },
    theme: {
      style:
        occasion === 'anniversary' || occasion === 'puzzle' || occasion === 'new-year'
          ? 'midnight-velvet'
          : 'champagne-ivory',
      accentParticles: true,
      handwritingFont: true,
      revealPace: 'cinematic',
    },
    privacy: {
      passwordProtected: false,
      expiryDays: 90,
      midnightUnlock: false,
    },
    createdAt: now,
    updatedAt: now,
    expiresAt: addDaysIso(90),
    storageMode: 'local',
    isPublished: false,
  };

  switch (occasion) {
    case 'new-year': {
      const nyPreset = NEW_YEAR_RELATION_PRESETS.partner;
      base.newYear = {
        recipientRelation: 'partner',
        targetYear: '2027',
        midnightHeadline: nyPreset.midnightHeadline,
        arrowMessage: nyPreset.arrowMessage,
        memoriesOfYear: [...nyPreset.memoriesOfYear],
        resolutions: [...nyPreset.resolutions],
        toastMessage: nyPreset.toastMessage,
        fortuneWishes: [...nyPreset.fortuneWishes],
      };
      break;
    }
    case 'birthday':
      base.birthday = {
        age: '',
        birthdayDate: todayDate,
        cakeTheme: 'royal-chocolate',
        cakeMessage: 'Make a wish & shine bright!',
        balloonMessages: [
          'May every dream find its wings this year.',
          'Thank you for bringing warmth to every room.',
          'Here is to laughter that lasts until midnight.',
          'You deserve every quiet joy and grand adventure.',
          'Happy Birthday — always stay wonderfully you!',
        ],
      };
      break;
    case 'special-someone':
      base.specialSomeone = {
        relationshipType: 'Partner',
        firstMeetingDate: '2023-02-14',
        vibe: 'poetic',
        arrowMessage: 'Straight to your heart — you mean the world to me ♥',
        reasons: [
          'The calm way you listen even on loud days',
          'Your laugh that turns ordinary evenings golden',
          'How effortlessly you make small moments feel sacred',
        ],
        promises: [
          'Always celebrate your wins, big or quiet',
          'Never stop writing little notes just because',
          'Walk beside you through every season',
        ],
        voiceNoteTranscript: '',
      };
      break;
    case 'friendship':
      base.friendship = {
        friendshipType: 'Best Friends',
        startDate: '2019-07-15',
        personality: 'Chaotic, loyal & endlessly funny',
        appreciationNotes: [
          'For every 2 AM call that turned panic into laughter.',
          'For cheering louder than anyone when things went right.',
          'For knowing what I mean before I finish the sentence.',
          'For never letting distance dim our bond.',
          'For being family chosen by heart.',
        ],
        friendshipRules: [
          'No filter, only honesty with kindness.',
          'Celebrate wins immediately; snack first, worry later.',
          'Random voice notes are always welcome.',
          'Show up when it matters, no excuses.',
          'Keep making absurd inside jokes forever.',
        ],
        puzzlePhotoIndex: 0,
      };
      break;
    case 'anniversary':
      base.anniversary = {
        anniversaryDate: todayDate,
        firstMeetingDate: '2021-11-26',
        arrowMessage: 'Every year with you hits closer to my heart ♥',
        milestones: [
          {
            id: crypto.randomUUID(),
            date: '2021-11-26',
            title: 'The Day Our Paths Crossed',
            description: 'One conversation that quietly changed everything.',
          },
          {
            id: crypto.randomUUID(),
            date: '2022-08-10',
            title: 'Our Favorite Trip',
            description: 'Rain, music, and endless stories along the road.',
          },
        ],
        reasons: [
          'Your patience and gentle grace',
          'How home feels like wherever you are',
          'Every shared dream we keep building',
        ],
        nextAnniversaryNote: 'May next year find us even closer, laughing at the same old stories.',
      };
      break;
    case 'proposal':
      base.proposal = {
        relationshipType: 'Soulmate',
        arrowMessage: 'My heart chose you long ago ♥',
        proposalQuestion: 'Will you keep writing every tomorrow with me?',
        playfulPrompt: 'Take your time... though my heart already knows its answer.',
        finalMessage: 'Thank you for making my favorite story real.',
      };
      break;
    case 'apology':
      base.apology = {
        personalQuestion: 'Can we talk over a calm cup of chai or coffee when you feel ready?',
        closingPromise: 'I value your peace more than my pride, and I will do better.',
      };
      break;
    case 'puzzle':
      base.puzzle = {
        difficulty: '3x3',
        secretMessage: 'Every piece of this memory belongs right next to you.',
      };
      break;
    case 'wedding':
      base.wedding = {
        brideName: '',
        groomName: '',
        weddingDateTime: `${todayDate}T19:00`,
        venueName: 'Royal Courtyard Pavilion',
        venueAddress: 'Jaipur, Rajasthan',
        mapUrl: 'https://maps.google.com',
        invitationTheme: 'royal-ivory',
        events: [
          { id: crypto.randomUUID(), title: 'Mehendi & Sangeet', time: '4:00 PM', venue: 'Garden Lawn' },
          { id: crypto.randomUUID(), title: 'Wedding Ceremony', time: '7:30 PM', venue: 'Grand Mandap' },
          { id: crypto.randomUUID(), title: 'Dinner Reception', time: '9:30 PM', venue: 'Crystal Hall' },
        ],
      };
      break;
    default:
      base.additional = {
        subtitle: meta.tagline,
        eventDate: todayDate,
        locationOrSchool: '',
        highlightPoints: [
          'A moment worth remembering forever',
          'Gratitude for every step along the way',
          'Wishing you endless joy ahead',
        ],
        closingWish: 'Always cheering for you with all my heart.',
        quizQuestions:
          occasion === 'personal-quiz'
            ? [
                {
                  id: crypto.randomUUID(),
                  question: 'What always makes us laugh the hardest together?',
                  options: ['Late-night snacks', 'Old inside jokes', 'Road trip playlists'],
                  correctIndex: 1,
                  funNote: 'Those inside jokes never get old!',
                },
                {
                  id: crypto.randomUUID(),
                  question: 'Which moment felt like pure magic?',
                  options: ['Our first long talk', 'A surprise celebration', 'Both of the above'],
                  correctIndex: 2,
                  funNote: 'Every moment counts when shared together.',
                },
              ]
            : undefined,
        travelStops:
          occasion === 'travel-memories'
            ? [
                {
                  id: crypto.randomUUID(),
                  date: todayDate,
                  title: 'First Stop — Golden Sunrise',
                  description: 'Coffee in hand, watching the horizon wake up.',
                },
                {
                  id: crypto.randomUUID(),
                  date: todayDate,
                  title: 'Second Stop — Night Market',
                  description: 'Street lights, music, and photographs we still treasure.',
                },
              ]
            : undefined,
        giftBoxItems:
          occasion === 'virtual-gift-box'
            ? ['A Ticket to Our Next Adventure', 'Unlimited Warm Hugs Pass', 'Midnight Dessert Voucher']
            : undefined,
      };
      break;
  }

  return base;
}
