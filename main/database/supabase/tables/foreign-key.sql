ALTER TABLE public.cases
  ADD COLUMN IF NOT EXISTS court_type text,
  ADD COLUMN IF NOT EXISTS state text;