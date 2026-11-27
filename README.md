# Forever Moments

**Tagline:** *Every Moment Deserves to Last Forever.*

Forever Moments is a free, production-ready digital gifting and interactive memories platform inspired by editorial keepsake storytelling, built with **React, Vite, TypeScript, Tailwind CSS, Framer Motion, HTML5 Canvas, and Supabase**.

## Features Implemented

- **Original Vector Brand Suite (`public/logo.svg`, `public/favicon.svg`, `public/brand/`)**
  - Infinity symbol with integrated heart crest & celestial sparkle, light/dark logos, wordmark, compact icon, and OpenGraph social card.
- **17 Specialized Interactive Occasion Templates**
  - **Birthday Surprise**: Unboxing animation, candle lighting & cake cutting, 5 poppable wish balloons, photo gallery, countdown/midnight unlock, handwritten letter, confetti finale.
  - **Special Someone**: 5-room interactive story, memory restoration puzzle, floating reason cards, sealed letter with Web Speech TTS narration, interactive promises checklist, relationship day counter.
  - **Friendship Museum**: 9-room interactive museum, photo puzzle, 5 appreciation exhibits, reading room letter, 5 friendship rules, finger-drawn Canvas signature, keepsake certificate.
  - **Anniversary Keepsake**: Live ticking years/days/hours/seconds counter, animated milestone timeline, interactive ring box reveal, sealed letter, future anniversary note.
  - **Proposal / Love Surprise**: Suspense reveal, custom/suggested question, Yes & Maybe Later interactive responses, celebration confetti.
  - **Sincere Apology**: Wax-sealed animated envelope, handwritten letter, photo deck, respectful reply options.
  - **Interactive Photo Puzzle**: 3x3 & 4x4 HTML5 Canvas puzzle with tap/drag swap, touch support, move counter, live timer, hold-to-peek, reset, and hidden message reveal.
  - **Wedding Invitation**: Bride & groom showcase, 3 luxury themes, ceremony schedule, live countdown, venue map link, gallery, and working RSVP submission.
  - **9 Additional Experiences**: Mother's Day, Father's Day, Graduation, Congratulations, Farewell, Memory Book flipbook, 3-layer Virtual Gift Box, scored Personal Memory Quiz, and Passport Travel Journal.
- **Smart Multilingual Music System (Hindi, English, Bhojpuri)**
  - Automatically filters tracks by the already-selected occasion and mood.
  - Supports original Web Audio instrumental previews, direct HTTPS audio links, and validated YouTube/Spotify embeds while respecting browser autoplay policies.
- **Multi-Step Creator Wizard & Live Preview**
  - Auto-saves drafts locally, optimizes uploaded images client-side, validates inputs, and offers Desktop, Mobile, and Fullscreen previews using real user-entered data.
- **Private Sharing, Privacy Controls & Admin Dashboard**
  - Unpredictable share codes (`/s/:code`), QR code generation, WhatsApp & Web Share API support, optional password lock, configurable expiry (default 90 days), midnight unlock, Data Deletion page, and protected Admin Dashboard.

## Local Development

```bash
cd E:\Dating
npm install
npm run dev
```

Without `.env` configured, the application runs transparently in **Local Development Mode** (saving drafts and local test links in your browser storage only, clearly badged as device-only).

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_PUBLIC_SITE_URL=https://your-domain.vercel.app
VITE_SUPPORT_EMAIL=care@forevermoments.in
```

> **Security:** Never place `SUPABASE_SERVICE_ROLE_KEY` in `.env` or any `VITE_*` variable.

## Supabase & Free-Tier Deployment

See [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) for:
- Running `supabase/migrations/001_initial_schema.sql`
- Deploying Edge Functions (`publish-gift`, `verify-gift-password`, `cleanup-expired`)
- Configuring an Admin account in `admin_users`
- Deploying to Vercel or Netlify free tier & free-tier quota notes.
