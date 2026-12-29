import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Cake,
  CalendarHeart,
  Gem,
  Heart,
  HeartHandshake,
  LogIn,
  Menu,
  Puzzle,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { supabase } from '@/services/supabaseClient';

interface MainLayoutProps {
  children: ReactNode;
  showOccasionStrip?: boolean;
}

const NAV_LINKS = [
  { to: '/occasions', label: 'Gifts' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/faq', label: 'Help & FAQ' },
  { to: '/about', label: 'About' },
];

const QUICK_OCCASIONS = [
  { slug: 'new-year', label: 'New Year 2027 ✨', icon: Sparkles },
  { slug: 'birthday', label: 'Birthday', icon: Cake },
  { slug: 'special-someone', label: 'Girlfriend / Partner', icon: Heart },
  { slug: 'friendship', label: 'Best friend', icon: Users },
  { slug: 'anniversary', label: 'Anniversary', icon: CalendarHeart },
  { slug: 'proposal', label: 'Proposal', icon: Gem },
  { slug: 'apology', label: 'Apology', icon: HeartHandshake },
  { slug: 'puzzle', label: 'Photo puzzle', icon: Puzzle },
  { slug: 'wedding', label: 'Wedding invite', icon: Sparkles },
];

export function MainLayout({ children, showOccasionStrip = true }: MainLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountName, setAccountName] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        setAccountName(
          (user.user_metadata?.full_name as string | undefined) || user.email?.split('@')[0] || 'Account',
        );
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setAccountName(
        user
          ? (user.user_metadata?.full_name as string | undefined) || user.email?.split('@')[0] || 'Account'
          : null,
      );
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-[#FFF8FA] text-[#181728]">
      <header className="sticky top-0 z-40 border-b border-[#ED185F]/10 bg-[#FFF8FA]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Forever Moments Home" className="shrink-0">
            <BrandLogo variant="light" />
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-semibold transition ${
                    isActive ? 'text-[#ED185F]' : 'text-[#332C48]/85 hover:text-[#ED185F]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {accountName ? (
              <Link
                to="/my-gifts"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ED185F]/25 bg-[#FCEBF1] px-3.5 py-1.5 text-xs font-bold text-[#ED185F] transition hover:bg-[#ED185F] hover:text-white"
              >
                <UserCheck className="h-3.5 w-3.5" />
                {accountName} · My Surprises
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#181728]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#181728] transition hover:border-[#ED185F] hover:text-[#ED185F]"
              >
                <LogIn className="h-3.5 w-3.5 text-[#ED185F]" />
                Login / Register
              </Link>
            )}
            <Link
              to="/admin"
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#5E535D] transition hover:bg-[#FCEBF1] hover:text-[#181728]"
            >
              Admin
            </Link>
            <Link
              to="/create?new=1"
              className="fm-cta-pink inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white transition"
            >
              Make a gift · Free
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#ED185F]/20 bg-white text-[#181728] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Second Row Quick-Jump Occasion Strip (Matching OurMoments Editorial Rhythm) */}
        {showOccasionStrip && (
          <div className="border-t border-dashed border-[#ED185F]/15 bg-[#FFFDF9]/85">
            <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 sm:justify-center sm:px-6">
              {QUICK_OCCASIONS.map(({ slug, label, icon: Icon }) => (
                <Link
                  key={slug}
                  to={`/create/${slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#ED185F]/15 bg-[#FCEBF1]/60 px-3.5 py-1 text-xs font-semibold text-[#332C48] transition hover:border-[#ED185F]/45 hover:bg-[#FCEBF1] hover:text-[#ED185F]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#ED185F]" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {mobileOpen && (
          <div className="border-t border-[#ED185F]/15 bg-white px-4 py-5 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2.5">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-base font-semibold text-[#181728] hover:bg-[#FCEBF1]/60"
                >
                  {item.label}
                </Link>
              ))}
              {accountName ? (
                <Link
                  to="/my-gifts"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#FCEBF1]/60 px-3 py-2.5 text-base font-bold text-[#ED185F]"
                >
                  {accountName} · My Surprises
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#FCEBF1]/60 px-3 py-2.5 text-base font-bold text-[#ED185F]"
                >
                  Login / Register (Save Surprises)
                </Link>
              )}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-medium text-[#5E535D] hover:bg-[#FCEBF1]/60"
              >
                Admin Dashboard
              </Link>
              <Link
                to="/create?new=1"
                onClick={() => setMobileOpen(false)}
                className="fm-cta-pink mt-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-bold text-white"
              >
                <Sparkles className="h-4 w-4" />
                Make a gift — Free Forever
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Torn-Paper Transition into Deep Midnight Footer */}
      <footer className="relative bg-[#151424] text-[#FAF6F0]">
        <div className="w-full overflow-hidden leading-none bg-[#FFF8FA]" aria-hidden="true">
          <svg viewBox="0 0 1440 36" className="block h-7 w-full" preserveAspectRatio="none">
            <path
              d="M0,18 L30,8 L60,24 L90,10 L120,26 L150,12 L180,22 L210,7 L240,25 L270,11 L300,26 L330,9 L360,21 L390,13 L420,25 L450,8 L480,23 L510,12 L540,26 L570,10 L600,24 L630,9 L660,22 L690,11 L720,27 L750,12 L780,23 L810,8 L840,24 L870,11 L900,26 L930,9 L960,21 L990,12 L1020,25 L1050,8 L1080,23 L1110,11 L1140,26 L1170,10 L1200,24 L1230,9 L1260,22 L1290,11 L1320,25 L1350,8 L1380,23 L1410,12 L1440,20 L1440,36 L0,36 Z"
              fill="#151424"
            />
          </svg>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <BrandLogo variant="dark" />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#FAF6F0]/75">
                Personalized digital gifts that feel real—crafted on your phone or laptop in minutes with
                interactive rooms, photos, wax-sealed letters, and Hindi &amp; English music.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D8B467]/35 bg-[#1E1A30] px-3.5 py-1.5 text-xs font-semibold text-[#F2DFB1]">
                100% Free Forever · Zero Payment Required
              </p>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[#F2DFB1]">Gifts</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#FAF6F0]/75">
                <li><Link to="/occasions/birthday" className="hover:text-white">Birthday Surprise</Link></li>
                <li><Link to="/occasions/special-someone" className="hover:text-white">Girlfriend / Partner</Link></li>
                <li><Link to="/occasions/friendship" className="hover:text-white">Friendship Museum</Link></li>
                <li><Link to="/occasions/anniversary" className="hover:text-white">Anniversary Timeline</Link></li>
                <li><Link to="/occasions/apology" className="hover:text-white">Sincere Apology</Link></li>
                <li><Link to="/occasions/puzzle" className="hover:text-white">Photo Puzzle</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[#F2DFB1]">Help & Policies</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#FAF6F0]/75">
                <li><Link to="/how-it-works" className="hover:text-white">How it works</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
                <li><Link to="/data-deletion" className="hover:text-white">Data Deletion</Link></li>
                <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#FAF6F0]/75 sm:flex-row">
            <p>© {new Date().getFullYear()} Forever Moments · Every Moment Deserves to Last Forever.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <span className="font-semibold text-[#F2DFB1]">Made with ♥ by Ankit Singh</span>
              <a
                href="https://wa.me/916388873564"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#7CE3A6] hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.23 1.07-2.54c.28-.31.61-.39.81-.39h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.31.79 1.3 1.69 2.1 1.16 1.03 2.13 1.35 2.44 1.5.31.15.49.13.67-.08.18-.2.77-.9.98-1.21.21-.31.41-.26.69-.15.28.1 1.78.84 2.09.99.31.15.51.23.58.36.08.13.08.76-.16 1.44z" />
                </svg>
                6388873564
              </a>
              <a
                href="mailto:ankitsani6288@gmail.com"
                className="text-[#FAF6F0]/80 hover:text-white"
              >
                ankitsani6288@gmail.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
