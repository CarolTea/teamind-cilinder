CREATE TABLE public.diagnostic_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  event_type text NOT NULL,
  step_id text,
  answer text,
  referrer text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX diagnostic_events_session_idx ON public.diagnostic_events (session_id);
CREATE INDEX diagnostic_events_created_idx ON public.diagnostic_events (created_at DESC, event_type);

GRANT INSERT ON public.diagnostic_events TO anon, authenticated;
GRANT ALL ON public.diagnostic_events TO service_role;

ALTER TABLE public.diagnostic_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert diagnostic events"
  ON public.diagnostic_events
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "No client reads"
  ON public.diagnostic_events
  FOR SELECT
  USING (false);
