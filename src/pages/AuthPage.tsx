import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  Heart,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { supabase, isSupabaseConfigured } from '@/services/supabaseClient';

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const initialMode = location.pathname.includes('register') ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emailVerificationSent, setEmailVerificationSent] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const requireEmailVerification =
    (import.meta.env.VITE_EMAIL_VERIFICATION as string | undefined) === 'true';

  useEffect(() => {
    setMode(location.pathname.includes('register') ? 'register' : 'login');
    setErrorMsg(null);
    setEmailVerificationSent(false);
    setResendStatus(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        navigate('/my-gifts', { replace: true });
      }
    });
    const { data: authSub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session?.user) {
        await ensureProfileRow(
          session.user.id,
          session.user.email ?? '',
          (session.user.user_metadata?.full_name as string | undefined) ?? '',
        );
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
        navigate('/my-gifts', { replace: true });
      }
    });
    return () => authSub.subscription.unsubscribe();
  }, [navigate]);

  async function handleResendVerification() {
    if (!supabase || !email.trim()) return;
    setResendStatus(null);
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    setResendStatus(
      error
        ? error.message
        : 'Verification link dubara bhej diya hai — Inbox aur Spam dono check karein!',
    );
  }

  async function ensureProfileRow(userId: string, userEmail: string, nameValue: string) {
    if (!supabase) return;
    await supabase.from('profiles').upsert(
      {
        id: userId,
        email: userEmail,
        full_name: nameValue.trim() || userEmail.split('@')[0],
      },
      { onConflict: 'id' },
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg('Database connection unavailable right now.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanName) {
          setErrorMsg('Please enter your name.');
          setLoading(false);
          return;
        }

        if (!requireEmailVerification) {
          // Instant registration without email SMTP delay via `register-user` Edge Function
          const { data: fnData, error: fnError } = await supabase.functions.invoke('register-user', {
            body: { fullName: cleanName, email: cleanEmail, password },
          });

          if (!fnError && !(fnData && fnData.ok === false)) {
            const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({
              email: cleanEmail,
              password,
            });
            if (loginErr) throw loginErr;
            if (loginData.user) {
              await ensureProfileRow(loginData.user.id, loginData.user.email ?? cleanEmail, cleanName);
            }
            confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
            navigate('/my-gifts', { replace: true });
            return;
          }

          if (fnError) {
            let extractedMsg: string | null = null;
            const ctx = (fnError as { context?: Response }).context;
            if (ctx && typeof ctx.json === 'function') {
              try {
                const payload = (await ctx.json()) as { error?: string };
                if (payload?.error) extractedMsg = payload.error;
              } catch {
                // Ignore body parse failure
              }
            }
            if (extractedMsg) {
              setErrorMsg(extractedMsg);
              setLoading(false);
              return;
            }
          } else if (fnData && fnData.ok === false) {
            setErrorMsg(fnData.error || 'Could not create account.');
            setLoading(false);
            return;
          }
        }

        // Standard Supabase signUp flow (sends click-to-verify email via configured Custom SMTP)
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: cleanName },
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });
        if (error) throw error;
        if (data.session && data.user) {
          await ensureProfileRow(data.user.id, data.user.email ?? cleanEmail, cleanName);
          confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
          navigate('/my-gifts', { replace: true });
        } else {
          setEmailVerificationSent(true);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.user) {
          await ensureProfileRow(
            data.user.id,
            data.user.email ?? email.trim(),
            (data.user.user_metadata?.full_name as string | undefined) ?? '',
          );
          navigate('/my-gifts', { replace: true });
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout showOccasionStrip={false}>
      <section className="relative overflow-hidden bg-[#151424] py-14 text-white sm:py-20">
        {/* Ambient 3D Aurora Orbs */}
        {!reduceMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
              animate={{ scale: [1, 1.18, 1], x: [0, 30, 0], opacity: [0.28, 0.45, 0.28] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-[#ED185F]/35 blur-[110px]"
            />
            <motion.div
              animate={{ scale: [1.1, 0.94, 1.1], x: [0, -24, 0], opacity: [0.22, 0.38, 0.22] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-24 bottom-8 h-96 w-96 rounded-full bg-[#D8B467]/25 blur-[120px]"
            />
            {[...Array(12)].map((_, idx) => (
              <motion.span
                key={idx}
                className="absolute h-1.5 w-1.5 rounded-full bg-[#F2DFB1]/70"
                style={{ left: `${(idx * 11 + 7) % 93}%`, top: `${(idx * 17 + 9) % 88}%` }}
                animate={{ y: [0, -14, 0], opacity: [0.25, 0.95, 0.25] }}
                transition={{ duration: 3.4 + (idx % 4), repeat: Infinity, delay: idx * 0.25 }}
              />
            ))}
          </div>
        )}

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Side: Animated 3D Keepsake Showcase */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8B467]/45 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#F2DFB1] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              Forever Moments Cloud Account · Free
            </span>

            <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Har Dost aur Special One ke Liye{' '}
              <span className="text-[#FF8FAB] italic">Alag Naya Surprise</span> Banayein.
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              Ek baar free account banayein aur apne saare created gifts ko ek jagah dekhein — bina purana data
              over-write hue jitne chahein naye unique surprises banayein aur share karein.
            </p>

            <Tilt3DCard maxTilt={10}>
              <div className="rounded-3xl border border-[#D8B467]/40 bg-gradient-to-br from-white/15 to-white/5 p-6 backdrop-blur-xl shadow-2xl">
                <div className="flex items-center justify-between text-xs text-[#F2DFB1]">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-widest">
                    <Gift className="h-4 w-4" /> My Surprises Vault
                  </span>
                  <span className="rounded-full bg-[#ED185F]/80 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    Synced
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { title: 'Unlimited Gifts', desc: 'Har baar fresh template khulega' },
                    { title: 'Cloud Links', desc: 'Saare share links dashboard par' },
                    { title: 'Manage Anytime', desc: 'Purane links kabhi bhi delete karein' },
                  ].map((item) => (
                    <div key={item.title} className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
                      <p className="text-xs font-bold text-[#F2DFB1]">{item.title}</p>
                      <p className="mt-1 text-[11px] leading-snug text-white/75">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>

          {/* Right Side: Interactive 3D Login / Register Card */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24, rotateX: 4 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 fm-perspective"
          >
            <div className="relative mx-auto max-w-md rounded-3xl border border-[#D8B467]/50 bg-[#FFFDF9] p-6 text-[#181728] shadow-[0_32px_80px_-14px_rgba(0,0,0,0.7)] sm:p-9">
              <span
                aria-hidden="true"
                className="fm-washi-tape absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-sm"
              />

              {/* Animated Pill Tabs */}
              <div className="relative mt-2 grid grid-cols-2 rounded-full border border-[#ED185F]/20 bg-[#FCEBF1]/60 p-1">
                {(['login', 'register'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setErrorMsg(null);
                        setEmailVerificationSent(false);
                      }}
                      className={`relative z-10 rounded-full py-2.5 text-sm font-bold transition ${
                        active ? 'text-white' : 'text-[#5E535D] hover:text-[#181728]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="authModePill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="fm-cta-pink absolute inset-0 -z-10 rounded-full shadow"
                        />
                      )}
                      {tab === 'login' ? 'Sign In (Login)' : 'Create Account'}
                    </button>
                  );
                })}
              </div>

              {emailVerificationSent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center"
                >
                  <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
                  <h2 className="mt-3 font-display text-2xl font-bold text-[#181728]">
                    Check Your Email Inbox!
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#5E535D]">
                    Humne <strong>{email}</strong> par ek verification link bheja hai. Email (aur Spam folder) mein link
                    click karte hi aapka account verify hokar apne aap login ho jaayega!
                  </p>
                  {resendStatus && (
                    <p className="mt-2 text-[11px] font-semibold text-emerald-700">{resendStatus}</p>
                  )}
                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => void handleResendVerification()}
                      className="rounded-full border border-[#181728]/15 bg-white py-2.5 text-xs font-bold text-[#181728] hover:border-[#ED185F]"
                    >
                      Resend Verification Email
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailVerificationSent(false);
                        setMode('login');
                      }}
                      className="fm-cta-pink w-full rounded-full py-3 text-xs font-bold text-white"
                    >
                      Go to Sign In →
                    </button>
                  </div>
                </motion.div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.form
                    key={mode}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    onSubmit={(e) => void handleSubmit(e)}
                    className="mt-6 space-y-4"
                  >
                    <div className="text-center">
                      <h2 className="font-display text-3xl font-bold text-[#181728]">
                        {mode === 'login' ? 'Welcome Back' : 'Join Forever Moments'}
                      </h2>
                      <p className="mt-1 text-xs text-[#5E535D]">
                        {mode === 'login'
                          ? 'Login karke apne purane aur naye surprises manage karein.'
                          : '100% Free — jitne chahein utne alag-alag gifts banayein.'}
                      </p>
                    </div>

                    {errorMsg && (
                      <div
                        role="alert"
                        className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                      >
                        {errorMsg}
                      </div>
                    )}

                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-fullname"
                          className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]"
                        >
                          Your Name
                        </label>
                        <div className="relative mt-1.5">
                          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ED185F]" />
                          <input
                            id="auth-fullname"
                            type="text"
                            required
                            autoComplete="name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Ankit Singh"
                            className="w-full rounded-xl border border-[#181728]/15 bg-[#FFF8FA] py-3 pl-10 pr-4 text-sm text-[#181728] focus:border-[#ED185F] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]"
                      >
                        Email Address
                      </label>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ED185F]" />
                        <input
                          id="auth-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-[#181728]/15 bg-[#FFF8FA] py-3 pl-10 pr-4 text-sm text-[#181728] focus:border-[#ED185F] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5E535D]"
                      >
                        Password
                      </label>
                      <div className="relative mt-1.5">
                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ED185F]" />
                        <input
                          id="auth-password"
                          type={showPw ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full rounded-xl border border-[#181728]/15 bg-[#FFF8FA] py-3 pl-10 pr-11 text-sm text-[#181728] focus:border-[#ED185F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw((v) => !v)}
                          aria-label={showPw ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5E535D] hover:text-[#181728]"
                        >
                          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="fm-cta-pink mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white transition disabled:opacity-60"
                    >
                      <Heart className="h-4 w-4 fill-white" />
                      {loading
                        ? 'Please wait...'
                        : mode === 'login'
                          ? 'Login & View My Surprises'
                          : 'Create Free Account'}
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <div className="flex items-center justify-center gap-2 pt-2 text-[11px] text-[#5E535D]">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Secured by Supabase Auth · Or continue</span>
                      <Link to="/create?new=1" className="font-bold text-[#ED185F] hover:underline">
                        without login
                      </Link>
                    </div>
                  </motion.form>
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
}
