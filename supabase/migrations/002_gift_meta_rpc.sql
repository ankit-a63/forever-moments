CREATE OR REPLACE FUNCTION public.get_gift_meta(p_share_code TEXT)
RETURNS TABLE (
  has_password BOOLEAN,
  scheduled_unlock_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT g.has_password, g.scheduled_unlock_at, g.expires_at
  FROM public.gifts g
  WHERE g.share_code = p_share_code
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_gift_meta(TEXT) TO anon, authenticated;
