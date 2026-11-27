import { motion, useReducedMotion } from 'framer-motion';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  animated?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'light',
  compact = false,
  animated = false,
  className = '',
}: BrandLogoProps) {
  const shouldReduceMotion = useReducedMotion();
  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 80 56"
        className="h-9 w-12 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`fm-grad-${variant}`} x1="8" y1="14" x2="72" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDark ? '#EED59B' : '#D8B467'} />
            <stop offset="52%" stopColor={isDark ? '#F4C2CE' : '#E89BAE'} />
            <stop offset="100%" stopColor={isDark ? '#A88CE8' : '#5B3E96'} />
          </linearGradient>
        </defs>
        <motion.path
          d="M40 31 C34 21 25.5 16.5 18 18.6 C9.5 21 9.5 41 18 43.4 C25.5 45.5 34 41 40 31 C46 21 54.5 16.5 62 18.6 C70.5 21 70.5 41 62 43.4 C54.5 45.5 46 41 40 31 Z"
          stroke={`url(#fm-grad-${variant})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={animated && !shouldReduceMotion ? { opacity: 0.35, scale: 0.94 } : false}
          animate={animated && !shouldReduceMotion ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '40px 31px' }}
        />
        <motion.path
          d="M40 16.2 C37.1 12.9 32.5 13.3 32.5 16.9 C32.5 20.1 36.6 22.8 40 25.4 C43.4 22.8 47.5 20.1 47.5 16.9 C47.5 13.3 42.9 12.9 40 16.2 Z"
          fill={isDark ? '#EED59B' : '#D8B467'}
          animate={
            animated && !shouldReduceMotion
              ? { scale: [1, 1.1, 1] }
              : undefined
          }
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '40px 19px' }}
        />
        <motion.path
          d="M62 6 L63.3 10.2 L67.5 11.5 L63.3 12.8 L62 17 L60.7 12.8 L56.5 11.5 L60.7 10.2 Z"
          fill={isDark ? '#EED59B' : '#D8B467'}
          animate={
            animated && !shouldReduceMotion
              ? { opacity: [0.55, 1, 0.55], rotate: [0, 12, 0] }
              : undefined
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '62px 11.5px' }}
        />
      </svg>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display text-lg sm:text-xl font-bold tracking-[0.12em] ${
              isDark ? 'text-ivory' : 'text-navy-950'
            }`}
          >
            FOREVER MOMENTS
          </span>
          <span
            className={`mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] ${
              isDark ? 'text-gold-soft/90' : 'text-violet-brand'
            }`}
          >
            Every Moment Deserves to Last Forever
          </span>
        </div>
      )}
    </div>
  );
}
