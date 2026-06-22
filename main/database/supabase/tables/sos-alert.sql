
-- Create SOS alerts table
CREATE TABLE public.sos_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  digipin TEXT,
  address TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  forwarded_to_police BOOLEAN NOT NULL DEFAULT false,
  forwarded_at TIMESTAMP WITH TIME ZONE,
  admin_notes TEXT,
  nearby_police_stations JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.sos_alerts ENABLE ROW LEVEL SECURITY;

-- Users can create their own SOS alerts
CREATE POLICY "Users can create SOS alerts"
ON public.sos_alerts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can view their own SOS alerts
CREATE POLICY "Users can view own SOS alerts"
ON public.sos_alerts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Admins can view all SOS alerts
CREATE POLICY "Admins can view all SOS alerts"
ON public.sos_alerts
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can update SOS alerts (forward, add notes)
CREATE POLICY "Admins can update SOS alerts"
ON public.sos_alerts
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Enable realtime for SOS alerts
ALTER PUBLICATION supabase_realtime ADD TABLE public.sos_alerts;
