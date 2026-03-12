
CREATE TABLE public.diagnostic_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  recommended_profile TEXT,
  recommended_program TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.diagnostic_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert diagnostic leads"
  ON public.diagnostic_leads
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can read all leads"
  ON public.diagnostic_leads
  FOR SELECT
  USING (false);
