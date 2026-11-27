# Supabase & Vercel Deployment Guide — Forever Moments

## 1. Create a Free Supabase Project
1. Sign up at [supabase.com](https://supabase.com) and create a new project (Free Tier: 500 MB PostgreSQL, 1 GB Storage, 500K Edge Function invocations/month).
2. Open **SQL Editor** in your Supabase Dashboard and execute the full contents of:
   - `supabase/migrations/001_initial_schema.sql`
3. Verify that the `gift-photos` Storage bucket and tables (`gifts`, `gift_photos`, `gift_milestones`, `gift_messages`, `gift_promises`, `gift_rsvps`, `music_catalog`, `gift_analytics`, `admin_users`) were created.

## 2. Deploy Supabase Edge Functions (Recommended for Password Protection & Cleanup)
Using the Supabase CLI:
```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase functions deploy publish-gift
supabase functions deploy verify-gift-password
supabase functions deploy cleanup-expired
```

## 3. Configure Protected Admin Access
1. In **Supabase Authentication → Users**, create your admin user with email and password.
2. Copy the user's UUID and insert them into `public.admin_users`:
```sql
INSERT INTO public.admin_users (user_id, email, role)
VALUES ('<USER-UUID>', 'admin@yourdomain.com', 'admin');
```
3. Visit `/admin` in the app and sign in with that Supabase Auth account.

## 4. Deploy Frontend to Vercel (Free Hobby Tier)
1. Push `E:\Dating` to a GitHub repository.
2. Import the repository in [vercel.com](https://vercel.com).
3. Framework preset: **Vite** (`npm run build`, output `dist`).
4. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_PUBLIC_SITE_URL`
5. `vercel.json` is already included to rewrite `/s/:code` and all SPA routes to `/index.html`.

## 5. Free-Tier Limitations & Quotas
- **Supabase Free Tier**: 500 MB database, 1 GB file storage, pauses after 7 days of zero API activity.
- **Client Image Optimization**: Forever Moments automatically resizes photos to max 1400px WebP/JPEG before upload (~120–250 KB per photo), fitting roughly 4,000+ gift photos inside 1 GB free storage.
- **Automatic Expiry**: Gifts default to 90-day retention; schedule `cleanup-expired` weekly via Supabase Cron / GitHub Actions to keep storage lean.
