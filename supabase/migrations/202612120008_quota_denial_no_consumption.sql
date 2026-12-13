-- Keep denied requests from consuming quota counters.
-- Staged migration only; never apply to production without explicit approval.

CREATE OR REPLACE FUNCTION public.consume_kom_submission_quota(
  p_user_id uuid,
  p_limit integer DEFAULT 5,
  p_window_seconds integer DEFAULT 3600
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $function$
DECLARE
  v_window timestamptz;
  v_count integer;
BEGIN
  IF p_user_id IS NULL OR p_limit IS NULL OR p_window_seconds IS NULL
     OR p_limit < 1 OR p_window_seconds < 60 OR p_window_seconds > 86400 THEN
    RETURN false;
  END IF;

  v_window := to_timestamp(
    floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
  );

  INSERT INTO private.kom_submission_usage(user_id, window_start, request_count)
  VALUES (p_user_id, v_window, 1)
  ON CONFLICT (user_id, window_start)
  DO UPDATE SET request_count = private.kom_submission_usage.request_count + 1
  WHERE private.kom_submission_usage.request_count < p_limit
  RETURNING request_count INTO v_count;

  DELETE FROM private.kom_submission_usage
  WHERE window_start < now() - interval '2 days';

  RETURN v_count IS NOT NULL;
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_kom_submission_quota(uuid, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_kom_submission_quota(uuid, integer, integer) TO service_role;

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
  v_bumped_count integer;
BEGIN
  IF p_user_id IS NULL OR p_minute_limit IS NULL OR p_daily_limit IS NULL OR p_monthly_limit IS NULL
     OR p_minute_limit < 1 OR p_daily_limit < 1 OR p_monthly_limit < 1 THEN
    RETURN false;
  END IF;

  -- Use a subtransaction so a limit hit in any window rolls back increments
  -- already attempted for the other windows.
  BEGIN
    WITH bumped AS (
      INSERT INTO private.kom_ai_usage (user_id, window_type, window_start, request_count)
      VALUES
        (p_user_id, 'minute', v_minute, 1),
        (p_user_id, 'day', v_day, 1),
        (p_user_id, 'month', v_month, 1)
      ON CONFLICT (user_id, window_type, window_start)
      DO UPDATE SET request_count = private.kom_ai_usage.request_count + 1
      WHERE private.kom_ai_usage.request_count < CASE EXCLUDED.window_type
        WHEN 'minute' THEN p_minute_limit
        WHEN 'day' THEN p_daily_limit
        WHEN 'month' THEN p_monthly_limit
      END
      RETURNING window_type
    )
    SELECT count(*)::integer INTO v_bumped_count FROM bumped;

    IF v_bumped_count <> 3 THEN
      RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'kom_quota_exceeded';
    END IF;
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    RETURN false;
  END;

  DELETE FROM private.kom_ai_usage
  WHERE window_start < now() - interval '3 months';

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_kom_ai_quota(uuid, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_kom_ai_quota(uuid, integer, integer, integer) TO service_role;
