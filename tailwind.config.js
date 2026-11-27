/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: 'var(--fm-navy-950)',
          900: 'var(--fm-navy-900)',
          800: 'var(--fm-navy-800)',
        },
        violet: {
          brand: 'var(--fm-violet)',
          soft: 'var(--fm-violet-soft)',
        },
        rose: {
          brand: 'var(--fm-rose)',
          soft: 'var(--fm-rose-soft)',
        },
        gold: {
          brand: 'var(--fm-gold)',
          soft: 'var(--fm-gold-soft)',
        },
        ivory: {
          DEFAULT: 'var(--fm-ivory)',
          deep: 'var(--fm-ivory-deep)',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        handwriting: ['"Caveat"', '"Segoe Script"', 'cursive'],
      },
      boxShadow: {
        editorial: '0 20px 60px -15px rgba(11, 16, 33, 0.14)',
        glow: '0 0 40px -10px rgba(216, 180, 103, 0.35)',
      },
    },
  },
  plugins: [],
};
