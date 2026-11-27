import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { shareCode, occasion, recipientName, senderName, payload, passwordPlain, scheduledUnlockAt, expiresAt } =
      body;

    if (!shareCode || !occasion || !recipientName || !senderName || !payload) {
      return new Response(JSON.stringify({ error: 'Missing required gift fields.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const passwordHash = passwordPlain ? await hashPassword(String(passwordPlain), String(shareCode)) : null;

    const { error } = await supabaseAdmin.from('gifts').insert({
      id: payload.id,
      share_code: shareCode,
      occasion,
      recipient_name: String(recipientName).slice(0, 120),
      sender_name: String(senderName).slice(0, 120),
      payload,
      has_password: Boolean(passwordHash),
      password_hash: passwordHash,
      scheduled_unlock_at: scheduledUnlockAt ?? null,
      expires_at: expiresAt,
    });

    if (error) throw error;

    return new Response(JSON.stringify({ ok: true, shareCode }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
