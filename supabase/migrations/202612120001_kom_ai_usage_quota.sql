-- Private, durable usage counters for the authenticated Kom assistant.
-- Stores only user ID, time windows, and request counts; never prompt content.
CREATE TABLE IF NOT EXISTS private.kom_ai_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  window_type text NOT NULL CHECK (window_type IN ('minute', 'day', 'month')),
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (user_id, window_type, window_start)
);

ALTER TABLE private.kom_ai_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.kom_ai_usage FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE private.kom_ai_usage TO service_role;

CREATE OR REPLACE FUNCTION public.consume_kom_ai_quota(
  p_user_id uuid,
  p_minute_limit integer,
  p_daily_limit integer,
  p_monthly_limit integer
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  v_minute timestamptz := date_trunc('minute', timezone('UTC', now())) AT TIME ZONE 'UTC';
  v_day timestamptz := date_trunc('day', timezone('UTC', now())) AT TIME ZONE 'UTC';
  v_month timestamptz := date_trunc('month', timezone('UTC', now())) AT TIME ZONE 'UTC';
  v_minute_count integer;
  v_day_count integer;
  v_month_count integer;
BEGIN
  IF p_user_id IS NULL OR p_minute_limit IS NULL OR p_daily_limit IS NULL OR p_monthly_limit IS NULL
     OR p_minute_limit < 1 OR p_daily_limit < 1 OR p_monthly_limit < 1 THEN
    RETURN false;
  END IF;

  WITH bumped AS (
    INSERT INTO private.kom_ai_usage (user_id, window_type, window_start, request_count)
    VALUES
      (p_user_id, 'minute', v_minute, 1),
      (p_user_id, 'day', v_day, 1),
      (p_user_id, 'month', v_month, 1)
    ON CONFLICT (user_id, window_type, window_start)
    DO UPDATE SET request_count = private.kom_ai_usage.request_count + 1
    RETURNING window_type, request_count
  )
  SELECT
    max(request_count) FILTER (WHERE window_type = 'minute'),
    max(request_count) FILTER (WHERE window_type = 'day'),
    max(request_count) FILTER (WHERE window_type = 'month')
  INTO v_minute_count, v_day_count, v_month_count
  FROM bumped;

  DELETE FROM private.kom_ai_usage
  WHERE window_start < now() - interval '3 months';

  RETURN coalesce(v_minute_count, 0) <= p_minute_limit
     AND coalesce(v_day_count, 0) <= p_daily_limit
     AND coalesce(v_month_count, 0) <= p_monthly_limit;
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_kom_ai_quota(uuid, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_kom_ai_quota(uuid, integer, integer, integer) TO service_role;
