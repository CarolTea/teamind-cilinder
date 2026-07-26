ALTER TABLE public.diagnostic_leads ADD COLUMN IF NOT EXISTS session_id text;
CREATE INDEX IF NOT EXISTS diagnostic_leads_session_idx ON public.diagnostic_leads (session_id);