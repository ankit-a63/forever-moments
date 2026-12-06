import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Eye, Heart, Lock, Music2, Pause, Play, RotateCcw, Send, Sparkles } from 'lucide-react';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { audioEngine } from '@/music/audioEngine';
import { getMergedMusicCatalog } from '@/services/giftService';
import { OCCASION_MAP, OCCASIONS, createDefaultGiftPayload } from '@/data/occasions';
import type { ExpiryDaysOption, GiftPayload, OccasionSlug, ThemeStyleId } from '@/types/gift';
import {
  deleteLocalDraft,
  getLatestDraftForOccasion,
  publishGift,
  saveDraftLocally,
  type PublishResult,
} from '@/services/giftService';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import { OccasionFields } from './OccasionFields';
import { PhotoUploader } from './PhotoUploader';
import { SmartMusicSelector } from '@/music/SmartMusicSelector';
import { PreviewViewport } from './PreviewViewport';
import { ShareModal } from '@/components/ShareModal';
import { validateExternalMusicUrl } from '@/utils/security';

const WIZARD_STEPS = [
  { id: 'occasion', label: 'Pick Occasion' },
  { id: 'names', label: 'Who Is It For' },
  { id: 'customize', label: 'Add Your Magic' },
  { id: 'photos', label: 'Polaroid Photos' },
  { id: 'letter', label: 'Sealed Letter' },
  { id: 'music', label: 'Music Soundtrack' },
  { id: 'privacy', label: 'Theme & Lock' },
  { id: 'preview', label: 'Preview & Share' },
];

const LETTER_SPARKS: Record<string, string[]> = {
  birthday: [
    'Happy Birthday! Watching you grow brighter every year is my favorite privilege. Thank you for every quiet laugh and unforgettable memory.',
    'May this new year bring you calm mornings, late-night laughter, and dreams turning real one by one.',
  ],
  'special-someone': [
    'You make ordinary days feel golden. Thank you for listening gently, laughing endlessly, and being my favorite place to land.',
    'No matter how busy life gets, every chapter is sweeter because I get to share it with you.',
  ],
  friendship: [
    'To the friend who turned late-night panic into uncontrollable laughter—thank you for showing up, no filter, every single time.',
    'Miles or schedules can never fade our inside jokes. Here is to forever friendship.',
  ],
  apology: [
    'I know my words hurt you, and I am truly sorry without excuses. Your peace matters more to me than pride, and I promise to do better.',
  ],
};

const THEME_CHOICES: Array<{ id: ThemeStyleId; label: string; swatch: string }> = [
  { id: 'midnight-velvet', label: 'Starry Plum Night', swatch: 'bg-[#1A0F1E] border-[#D8B467]' },
  { id: 'rose-petal', label: 'Velvet Rose', swatch: 'bg-[#3A1931] border-[#ED185F]' },
  { id: 'champagne-ivory', label: 'Warm Starry Gold', swatch: 'bg-[#2A1424] border-[#F2DFB1]' },
  { id: 'violet-twilight', label: 'Violet Twilight', swatch: 'bg-[#241942] border-[#8A5EC2]' },
  { id: 'emerald-garden', label: 'Emerald Night', swatch: 'bg-[#132924] border-[#D8B467]' },
];

export function CreatorWizard() {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialOccasion: OccasionSlug =
    slug && slug in OCCASION_MAP ? (slug as OccasionSlug) : 'birthday';
  const prefilledName = searchParams.get('for')?.trim() || '';
  const forceFreshNew = searchParams.get('new') === '1';

  const [step, setStep] = useState<number>(slug ? 1 : 0);
  const [gift, setGift] = useState<GiftPayload>(() => {
    const existing = forceFreshNew ? null : getLatestDraftForOccasion(initialOccasion);
    const base = existing ?? createDefaultGiftPayload(initialOccasion);
    if (prefilledName && !base.recipientName) {
      base.recipientName = prefilledName;
    }
    if ((base.music.language as string) === 'Bhojpuri') {
      base.music.language = 'Hindi';
    }
    return base;
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [crafting, setCrafting] = useState(false);
  const [sidebarMusicPlaying, setSidebarMusicPlaying] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState<PublishResult | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  useEffect(() => {
    const unsub = audioEngine.subscribe(() => {
      setSidebarMusicPlaying(audioEngine.getStatus().isPlaying);
    });
    return () => {
      unsub();
      audioEngine.stop(false);
    };
  }, []);

  useEffect(() => {
    if (slug && slug in OCCASION_MAP && slug !== gift.occasion) {
      const existing = getLatestDraftForOccasion(slug as OccasionSlug);
      const next = existing ?? createDefaultGiftPayload(slug as OccasionSlug);
      if (prefilledName && !next.recipientName) next.recipientName = prefilledName;
      setGift(next);
      setStep(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    saveDraftLocally(gift);
  }, [gift]);

  const meta = OCCASION_MAP[gift.occasion];
  const sidebarTint =
    gift.occasion === 'birthday'
      ? 'bg-[#FFE9DB]'
      : gift.occasion === 'special-someone' || gift.occasion === 'proposal' || gift.occasion === 'apology'
        ? 'bg-[#FCEBF1]'
        : 'bg-[#F8F1E7]';

  function handleStartFresh(targetOccasion?: OccasionSlug) {
    audioEngine.stop(true);
    setSidebarMusicPlaying(false);
    deleteLocalDraft(gift.id);
    const fresh = createDefaultGiftPayload(targetOccasion ?? gift.occasion);
    setGift(fresh);
    setPublishResult(null);
    setShareModalOpen(false);
    setValidationError(null);
    setStep(targetOccasion ? 1 : 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectOccasion(nextSlug: OccasionSlug) {
    const existing = forceFreshNew ? null : getLatestDraftForOccasion(nextSlug);
    const next = existing ?? createDefaultGiftPayload(nextSlug);
    setGift(next);
    setValidationError(null);
    navigate(`/create/${nextSlug}`, { replace: true });
    setStep(1);
  }

  function validateStep(currentStep: number): string | null {
    if (currentStep === 1) {
      if (!gift.recipientName.trim()) return 'Please enter the recipient’s name.';
      if (!gift.senderName.trim()) return 'Please enter your name (sender).';
    }
    if (currentStep === 2 && gift.occasion === 'wedding') {
      if (!gift.wedding?.brideName.trim() || !gift.wedding?.groomName.trim()) {
        return 'Please enter both the bride and groom names.';
      }
    }
    if (currentStep === 5 && gift.music.enabled && gift.music.customUrl?.trim()) {
      const musicCheck = validateExternalMusicUrl(gift.music.customUrl);
      if (!musicCheck.valid) {
        return musicCheck.reason ?? 'Please enter a valid HTTPS YouTube, Spotify, or audio link.';
      }
    }
    if (currentStep === 6 && gift.privacy.passwordProtected && !(gift.privacy.passwordPlain?.trim())) {
      return 'Please enter a secret password or disable password protection.';
    }
    return null;
  }

  function enterPreviewWithCrafting() {
    audioEngine.stop();
    setSidebarMusicPlaying(false);
    setCrafting(true);
    window.setTimeout(() => {
      setCrafting(false);
      setStep(7);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 950);
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    if (step === 6) {
      enterPreviewWithCrafting();
      return;
    }
    setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBack() {
    setValidationError(null);
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handlePublish() {
    const err = validateStep(1) || validateStep(2) || validateStep(5) || validateStep(6);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setPublishing(true);
    try {
      const result = await publishGift(gift);
      setPublishResult(result);
      setShareModalOpen(true);
    } catch (e) {
      setValidationError(e instanceof Error ? e.message : 'Unable to publish gift.');
    } finally {
      setPublishing(false);
    }
  }

  const sparks = LETTER_SPARKS[gift.occasion] ?? LETTER_SPARKS.birthday;

  if (crafting) {
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="fm-starry-plum w-full rounded-3xl border border-[#D8B467]/45 p-10 text-white shadow-editorial">
          <Heart className="mx-auto h-12 w-12 animate-pulse fill-[#ED185F] text-[#ED185F]" />
          <h2 className="mt-4 font-display text-3xl font-bold">
            Crafting {gift.recipientName || 'their'}&apos;s surprise…
          </h2>
          <p className="mt-2 text-xs text-white/75">
            Sealing your letter, hanging photos on fairy lights &amp; tuning {gift.music.language} music…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {step < 7 ? (
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#ED185F]/15 bg-white shadow-editorial lg:grid-cols-12">
          {/* LEFT WARM STATIONERY SIDEBAR */}
          <aside className={`${sidebarTint} flex flex-col justify-between p-6 sm:p-8 lg:col-span-4`}>
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#ED185F]">
                  {String(step + 1).padStart(2, '0')} / 08
                </span>
                <span className="text-[11px] font-bold text-[#181728]/70">100% Free</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold text-[#181728]">{meta.title}</h1>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="font-handwriting text-2xl text-[#5E535D]">
                  {gift.recipientName ? `For ${gift.recipientName}` : 'Auto-saved on your device'}
                </p>
                <button
                  type="button"
                  onClick={() => handleStartFresh(gift.occasion)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#ED185F]/30 bg-white/85 px-3 py-1 text-[11px] font-bold text-[#ED185F] transition hover:bg-[#ED185F] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Start Fresh New
                </button>
              </div>

              {/* Vertical Checklist */}
              <ol className="mt-6 space-y-2">
                {WIZARD_STEPS.map((item, idx) => {
                  const active = idx === step;
                  const done = idx < step;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setStep(idx)}
                        aria-current={active ? 'step' : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                          active
                            ? 'bg-white text-[#181728] shadow-sm'
                            : done
                              ? 'text-[#181728]/80 hover:bg-white/50'
                              : 'text-[#5E535D]/70 hover:bg-white/40'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] ${
                            active
                              ? 'bg-[#ED185F] text-white'
                              : done
                                ? 'bg-emerald-600 text-white'
                                : 'bg-white/80 text-[#5E535D]'
                          }`}
                        >
                          {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <Tilt3DCard maxTilt={11} className="mt-6">
              <div className="fm-starry-plum relative overflow-hidden rounded-2xl border border-[#D8B467]/50 p-5 text-white shadow-2xl">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> 3D Gift Preview
                  </span>
                  <span>{gift.music.enabled ? gift.music.language : 'Silent'}</span>
                </div>

                <div style={{ transform: 'translateZ(20px)' }} className="mt-3">
                  <p className="font-display text-2xl font-bold">
                    {gift.recipientName ? `For ${gift.recipientName}` : `Your ${meta.shortTitle}`}
                  </p>
                  <p className="mt-0.5 font-handwriting text-xl text-white/85">
                    {gift.senderName ? `With love from ${gift.senderName}` : 'Fill details to personalize'}
                  </p>
                </div>

                {gift.photos.length > 0 && (
                  <div className="mt-3 flex items-center gap-1.5">
                    {gift.photos.slice(0, 4).map((p) => (
                      <img
                        key={p.id}
                        src={p.url}
                        alt=""
                        className="h-8 w-8 rounded-lg border border-white/30 object-cover"
                      />
                    ))}
                    <span className="ml-1 text-[10px] font-semibold text-[#F2DFB1]">
                      +{gift.photos.length} photo{gift.photos.length > 1 ? 's' : ''}
                    </span>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5 text-[10px] font-semibold text-white/80">
                  <span className="rounded-full bg-white/10 px-2 py-0.5">3D Box</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5">Heart Arrow</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5">Petals</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5">Puzzle</span>
                </div>

                {gift.music.enabled && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (sidebarMusicPlaying) {
                        audioEngine.stop(true);
                        setSidebarMusicPlaying(false);
                      } else {
                        await audioEngine.unlockAndPlayGiftMusic(
                          gift.music,
                          gift.occasion,
                          meta.mood,
                          getMergedMusicCatalog(),
                          { loop: false, maxDurationMs: 28000 },
                        );
                        setSidebarMusicPlaying(true);
                      }
                    }}
                    className="mt-4 flex w-full items-center justify-between rounded-xl border border-[#F2DFB1]/35 bg-white/10 px-3 py-2 text-xs font-semibold text-[#F2DFB1] hover:bg-white/20"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Music2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{gift.music.trackTitle || `${gift.music.language} Song`}</span>
                    </span>
                    {sidebarMusicPlaying ? <Pause className="h-3.5 w-3.5 shrink-0" /> : <Play className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                )}
              </div>
            </Tilt3DCard>

            <div className="mt-5 rounded-2xl border border-dashed border-[#181728]/15 bg-white/75 p-4 text-xs text-[#5E535D]">
              <p className="font-bold text-[#181728]">
                {isSupabaseConfigured ? 'Cloud Sync Active' : 'Local Preview Mode'}
              </p>
              <p className="mt-1">
                {isSupabaseConfigured
                  ? 'Publishing creates a live link shareable across any phone.'
                  : 'Supabase is not connected yet; links work on this browser for testing.'}
              </p>
            </div>
          </aside>

          {/* RIGHT COMPOSER WORKSPACE WITH 3D STEP TRANSITION */}
          <div className="p-6 sm:p-9 lg:col-span-8 fm-perspective">
            {validationError && (
              <div role="alert" className="mb-5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900">
                {validationError}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 12, rotateX: 3 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -10, rotateX: -3 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >

            {step === 0 && (
              <div>
                <h2 className="font-display text-3xl font-bold text-[#181728]">Choose your occasion</h2>
                <p className="mt-1 text-sm text-[#5E535D]">
                  Every template builds an interactive experience with matched Hindi &amp; English music.
                </p>
                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {OCCASIONS.map((item) => {
                    const selected = item.slug === gift.occasion;
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => selectOccasion(item.slug)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-[#ED185F] bg-[#FCEBF1]/60 ring-2 ring-[#ED185F]/20'
                            : 'border-[#181728]/10 bg-[#FFFDF9] hover:border-[#ED185F]/50'
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#ED185F]">
                          {item.category} · Free
                        </span>
                        <h3 className="mt-1 font-display text-2xl font-bold text-[#181728]">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#5E535D]">{item.tagline}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-3xl font-bold text-[#181728]">Who is this gift for?</h2>
                  <p className="mt-1 text-sm text-[#5E535D]">
                    Their name appears on the envelope, gift tag, and inside every interactive scene.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="recipient-name" className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]">
                      Recipient Name <span className="text-[#ED185F]">*</span>
                    </label>
                    <input
                      id="recipient-name"
                      required
                      enterKeyHint="next"
                      value={gift.recipientName}
                      onChange={(e) => setGift({ ...gift, recipientName: e.target.value })}
                      placeholder="e.g. Ananya"
                      className="mt-1.5 w-full rounded-xl border border-[#181728]/15 bg-[#FFFDF9] px-4 py-3 font-handwriting text-2xl text-[#ED185F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sender-name" className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]">
                      From (Your Name) <span className="text-[#ED185F]">*</span>
                    </label>
                    <input
                      id="sender-name"
                      required
                      enterKeyHint="next"
                      value={gift.senderName}
                      onChange={(e) => setGift({ ...gift, senderName: e.target.value })}
                      placeholder="e.g. Kabir"
                      className="mt-1.5 w-full rounded-xl border border-[#181728]/15 bg-[#FFFDF9] px-4 py-3 font-handwriting text-2xl text-[#181728]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="gift-headline" className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]">
                    Opening Title
                  </label>
                  <input
                    id="gift-headline"
                    value={gift.headline}
                    onChange={(e) => setGift({ ...gift, headline: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-[#181728]/15 bg-[#FFFDF9] px-4 py-3 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-display text-3xl font-bold text-[#181728]">Customize {meta.shortTitle}</h2>
                <p className="mb-5 mt-1 text-sm text-[#5E535D]">
                  Personalize the interactive balloons, rooms, dates, or questions inside this gift.
                </p>
                <OccasionFields gift={gift} onChange={setGift} />
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-display text-3xl font-bold text-[#181728]">Hang Photos on Fairy Lights</h2>
                <p className="mb-5 mt-1 text-sm text-[#5E535D]">
                  Upload snapshots and add handwritten captions—automatically optimized for mobile speed.
                </p>
                <PhotoUploader
                  occasion={gift.occasion}
                  photos={gift.photos}
                  onChange={(photos) => setGift({ ...gift, photos })}
                  puzzlePhotoIndex={gift.friendship?.puzzlePhotoIndex}
                  onSelectPuzzlePhoto={(idx) =>
                    gift.friendship &&
                    setGift({ ...gift, friendship: { ...gift.friendship, puzzlePhotoIndex: idx } })
                  }
                />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-3xl font-bold text-[#181728]">Write Your Sealed Letter</h2>
                  <span className="text-xs font-semibold text-[#5E535D]">
                    {gift.letter.length} / 2500
                  </span>
                </div>

                {/* One-Tap Writing Sparks */}
                <div className="rounded-2xl border border-dashed border-[#ED185F]/35 bg-[#FCEBF1]/45 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ED185F]">
                    <Sparkles className="h-3.5 w-3.5" /> Need a spark? Tap to fill &amp; edit
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {sparks.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setGift({ ...gift, letter: s })}
                        className="rounded-full border border-[#ED185F]/25 bg-white px-3.5 py-1.5 text-xs font-medium text-[#181728] hover:border-[#ED185F]"
                      >
                        Spark #{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  id="gift-letter"
                  rows={7}
                  maxLength={2500}
                  value={gift.letter}
                  onChange={(e) => setGift({ ...gift, letter: e.target.value })}
                  placeholder={`Write from the heart for ${gift.recipientName || 'them'}...`}
                  className="fm-lined-paper w-full rounded-2xl border border-[#D8B467]/45 p-5 font-handwriting text-2xl leading-[34px] text-[#181728]"
                />
              </div>
            )}

            {step === 5 && (
              <div>
                <h2 className="font-display text-3xl font-bold text-[#181728]">
                  Choose Soundtrack (Hindi · English)
                </h2>
                <p className="mb-5 mt-1 text-sm text-[#5E535D]">
                  Automatically matched to your <strong>{meta.title}</strong> mood.
                </p>
                <SmartMusicSelector
                  occasion={gift.occasion}
                  value={gift.music}
                  onChange={(music) => setGift({ ...gift, music })}
                />
              </div>
            )}

            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl font-bold text-[#181728]">Night Sky Theme &amp; Gift Lock</h2>
                  <p className="mt-1 text-sm text-[#5E535D]">
                    Customize the recipient atmosphere and optional private PIN/password.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {THEME_CHOICES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setGift({ ...gift, theme: { ...gift.theme, style: t.id } })}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-xs font-semibold transition ${
                        gift.theme.style === t.id
                          ? 'border-[#ED185F] ring-2 ring-[#ED185F]/25'
                          : 'border-[#181728]/10'
                      }`}
                    >
                      <span className={`h-8 w-8 rounded-full border-2 ${t.swatch}`} />
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-3 rounded-2xl border border-[#181728]/10 bg-[#FFFDF9] p-4 text-sm">
                    <input
                      type="checkbox"
                      checked={gift.theme.handwritingFont}
                      onChange={(e) =>
                        setGift({ ...gift, theme: { ...gift.theme, handwritingFont: e.target.checked } })
                      }
                      className="h-4 w-4 accent-[#ED185F]"
                    />
                    <span>Handwritten script inside sealed letter</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-2xl border border-[#181728]/10 bg-[#FFFDF9] p-4 text-sm">
                    <input
                      type="checkbox"
                      checked={gift.theme.accentParticles}
                      onChange={(e) =>
                        setGift({ ...gift, theme: { ...gift.theme, accentParticles: e.target.checked } })
                      }
                      className="h-4 w-4 accent-[#ED185F]"
                    />
                    <span>Twinkling starlight particles</span>
                  </label>
                </div>

                <div className="space-y-4 rounded-2xl border border-dashed border-[#ED185F]/35 bg-[#FCEBF1]/35 p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#181728]">
                    <Lock className="h-4 w-4 text-[#ED185F]" />
                    Private Lock &amp; Retention
                  </div>

                  <label className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={gift.privacy.passwordProtected}
                      onChange={(e) =>
                        setGift({
                          ...gift,
                          privacy: { ...gift.privacy, passwordProtected: e.target.checked },
                        })
                      }
                      className="h-4 w-4 accent-[#ED185F]"
                    />
                    <span>Lock this gift with a secret PIN or password</span>
                  </label>

                  {gift.privacy.passwordProtected && (
                    <input
                      type="text"
                      value={gift.privacy.passwordPlain ?? ''}
                      onChange={(e) =>
                        setGift({
                          ...gift,
                          privacy: { ...gift.privacy, passwordPlain: e.target.value },
                        })
                      }
                      placeholder="e.g. 1402 or our favorite place..."
                      className="w-full rounded-xl border border-[#181728]/15 bg-white px-4 py-2.5 text-sm"
                    />
                  )}

                  <div>
                    <label htmlFor="expiry-days" className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]">
                      Link Active Duration
                    </label>
                    <select
                      id="expiry-days"
                      value={gift.privacy.expiryDays}
                      onChange={(e) =>
                        setGift({
                          ...gift,
                          privacy: { ...gift.privacy, expiryDays: Number(e.target.value) as ExpiryDaysOption },
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#181728]/15 bg-white px-3.5 py-2.5 text-sm sm:max-w-xs"
                    >
                      <option value={30}>30 Days</option>
                      <option value={90}>90 Days (Default)</option>
                      <option value={180}>180 Days</option>
                      <option value={365}>365 Days</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
              </motion.div>
            </AnimatePresence>

            {/* Composer Footer Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#181728]/10 pt-5">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#181728]/15 px-5 py-2.5 text-sm font-semibold text-[#181728] hover:bg-[#FCEBF1]/50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={enterPreviewWithCrafting}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ED185F]/30 bg-[#FCEBF1]/60 px-5 py-2.5 text-sm font-bold text-[#ED185F] hover:bg-[#FCEBF1]"
                >
                  <Eye className="h-4 w-4" /> Watch Free Preview
                </button>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handlePublish()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#181728]/15 bg-white px-5 py-2.5 text-sm font-bold text-[#181728] hover:border-[#ED185F] disabled:opacity-50"
                >
                  <Send className="h-4 w-4 text-[#ED185F]" />
                  {publishing ? 'Creating...' : 'Create Link'}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="fm-cta-pink inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-bold text-white"
                >
                  {step === 6 ? 'Craft & Preview' : 'Continue'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#ED185F]/20 bg-white p-6 shadow-editorial">
            <div>
              <span className="inline-block rounded-full bg-[#FCEBF1] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#ED185F]">
                Ready · 100% Free
              </span>
              <h1 className="mt-1 font-display text-3xl font-bold text-[#181728]">
                {gift.recipientName ? `${gift.recipientName}'s Gift Is Ready` : 'Your Surprise Is Ready'}
              </h1>
              <p className="mt-1 text-sm text-[#5E535D]">
                Test the full recipient journey below, then generate your private shareable link—zero payment required.
              </p>
            </div>

            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublish()}
              className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-bold text-white transition disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {publishing ? 'Creating Private Link...' : 'Get Private Share Link (Free)'}
            </button>
          </div>

          <PreviewViewport
            gift={gift}
            onBackToEditor={() => setStep(6)}
            onJumpToStep={(idx) => setStep(idx)}
          />
        </div>
      )}

      <ShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        onCreateAnother={() => handleStartFresh()}
        result={publishResult}
        recipientName={gift.recipientName}
        occasionTitle={meta.title}
      />
    </div>
  );
}
