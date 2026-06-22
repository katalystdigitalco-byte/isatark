
-- Make user_id nullable for anonymous SOS alerts
ALTER TABLE public.sos_alerts ALTER COLUMN user_id DROP NOT NULL;

-- Drop existing insert policy that requires auth
DROP POLICY IF EXISTS "Users can create SOS alerts" ON public.sos_alerts;

-- Allow anyone (even anonymous/unauthenticated) to insert SOS alerts
CREATE POLICY "Anyone can create SOS alerts"
ON public.sos_alerts FOR INSERT TO anon, authenticated
WITH CHECK (true);
