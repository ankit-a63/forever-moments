import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  Gift,
  LogOut,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { OCCASION_MAP } from '@/data/occasions';
import { deleteOwnGift, fetchMyGifts, type MyGiftSummary } from '@/services/giftService';
import { supabase } from '@/services/supabaseClient';
import { formatReadableDate } from '@/utils/dates';

export function MyGiftsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [gifts, setGifts] = useState<MyGiftSummary[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  async function loadAccountAndGifts() {
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setUserEmail(null);
      setLoading(false);
      return;
    }
    setUserEmail(data.user.email ?? '');
    setUserName((data.user.user_metadata?.full_name as string | undefined) || '');
    const items = await fetchMyGifts();
    setGifts(items);
    setLoading(false);
  }

  useEffect(() => {
    void loadAccountAndGifts();
  }, []);

  async function handleCopy(code: string) {
    const url = `${window.location.origin}/s/${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleDelete(code: string) {
    const ok = await deleteOwnGift(code);
    if (ok) {
      setGifts((prev) => prev.filter((g) => g.shareCode !== code));
    }
  }

  async function handleSignOut() {
    await supabase?.auth.signOut();
    navigate('/login');
  }

  return (
    <MainLayout>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#5E535D]">Loading your surprises...</div>
        ) : !userEmail ? (
          <div className="mx-auto max-w-md rounded-3xl border border-[#ED185F]/20 bg-white p-8 text-center shadow-editorial">
            <Gift className="mx-auto h-10 w-10 text-[#ED185F]" />
            <h1 className="mt-3 font-display text-3xl font-bold text-[#181728]">
              Login to View Your Surprises
            </h1>
            <p className="mt-2 text-sm text-[#5E535D]">
              Apne saare created gifts dekhne, share links copy karne, aur har baar naya gift banane ke liye login karein.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link to="/login" className="fm-cta-pink rounded-full py-3 text-sm font-bold text-white">
                Login / Register Free →
              </Link>
              <Link
                to="/create?new=1"
                className="rounded-full border border-[#181728]/15 py-3 text-xs font-semibold text-[#181728]"
              >
                Or Create Fresh Surprise Without Login
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header Banner */}
            <div className="fm-starry-plum flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D8B467]/40 p-7 text-white shadow-editorial">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F2DFB1]">
                  <Sparkles className="h-3 w-3" /> My Account · {userEmail}
                </span>
                <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                  {userName ? `${userName}'s` : 'Your'} Created Surprises
                </h1>
                <p className="mt-1 text-sm text-white/75">
                  Har baar naya unique gift banayein — aapke purane gifts yahan safely saved rehte hain.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/create?new=1"
                  className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Create New Surprise
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            </div>

            {/* Created Gifts Grid */}
            {gifts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#ED185F]/30 bg-white p-12 text-center">
                <Gift className="mx-auto h-10 w-10 text-[#ED185F]" />
                <h2 className="mt-3 font-display text-2xl font-bold text-[#181728]">No Cloud Surprises Yet</h2>
                <p className="mt-1 text-sm text-[#5E535D]">
                  Apna pehla surprise banayein — wo yahan automatically save ho jaayega!
                </p>
                <Link
                  to="/create?new=1"
                  className="fm-cta-pink mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Create Your First Surprise
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {gifts.map((item, idx) => {
                  const occ = OCCASION_MAP[item.occasion];
                  const fullUrl = `${window.location.origin}/s/${item.shareCode}`;
                  const waUrl = `https://wa.me/?text=${encodeURIComponent(
                    `I made a ${occ?.title ?? 'special'} surprise for you, ${item.recipientName}! Open it here: ${fullUrl}`,
                  )}`;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Tilt3DCard maxTilt={6}>
                        <div className="relative rounded-2xl border border-[#ED185F]/15 bg-white p-6 shadow-sm">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#ED185F]">
                            <span>{occ?.shortTitle ?? item.occasion}</span>
                            <span className="text-[#5E535D]">{item.viewCount} views</span>
                          </div>
                          <h3 className="mt-2 font-display text-2xl font-bold text-[#181728]">
                            For {item.recipientName}
                          </h3>
                          <p className="font-handwriting text-xl text-[#5E535D]">From {item.senderName}</p>
                          <p className="mt-2 text-[11px] text-[#5E535D]">
                            Created {formatReadableDate(item.createdAt)} · Expires {formatReadableDate(item.expiresAt)}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopy(item.shareCode)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#181728] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ED185F]"
                            >
                              {copiedCode === item.shareCode ? (
                                <Check className="h-3.5 w-3.5 text-emerald-300" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              {copiedCode === item.shareCode ? 'Copied' : 'Copy Link'}
                            </button>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-[#1F9D55] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#198749]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                            </a>
                            <a
                              href={`/s/${item.shareCode}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[#181728]/15 px-3 py-1.5 text-xs font-semibold text-[#181728] hover:border-[#ED185F]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" /> Open
                            </a>
                            <button
                              type="button"
                              onClick={() => void handleDelete(item.shareCode)}
                              aria-label={`Delete gift for ${item.recipientName}`}
                              className="ml-auto inline-flex items-center rounded-full border border-rose-200 px-2.5 py-1.5 text-xs text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </Tilt3DCard>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
