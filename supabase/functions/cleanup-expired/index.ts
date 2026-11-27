import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async () => {
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  const nowIso = new Date().toISOString();
  const { data: expiredGifts, error } = await supabaseAdmin
    .from('gifts')
    .select('id, share_code, payload')
    .lte('expires_at', nowIso)
    .limit(200);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  let deletedCount = 0;
  for (const row of expiredGifts ?? []) {
    const photos = (row.payload?.photos ?? []) as Array<{ storagePath?: string }>;
    const paths = photos.map((p) => p.storagePath).filter((p): p is string => Boolean(p));
    if (paths.length > 0) {
      await supabaseAdmin.storage.from('gift-photos').remove(paths);
    }
    await supabaseAdmin.from('gifts').delete().eq('id', row.id);
    deletedCount += 1;
  }

  return new Response(JSON.stringify({ ok: true, deletedCount }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
