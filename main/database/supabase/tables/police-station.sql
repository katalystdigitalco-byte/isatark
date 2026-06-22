
-- Police stations table
CREATE TABLE public.police_stations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  station_code TEXT,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.police_stations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view police stations" ON public.police_stations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can insert police stations" ON public.police_stations FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update police stations" ON public.police_stations FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete police stations" ON public.police_stations FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Police signup requests
CREATE TABLE public.police_signup_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  full_name TEXT NOT NULL,
  badge_number TEXT NOT NULL,
  designation TEXT NOT NULL,
  station_name TEXT NOT NULL,
  area TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.police_signup_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own police signup request" ON public.police_signup_requests FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create police signup request" ON public.police_signup_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all police requests" ON public.police_signup_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update police requests" ON public.police_signup_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- FIR Reports table
CREATE TABLE public.fir_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  fir_number TEXT NOT NULL UNIQUE,
  complainant_name TEXT NOT NULL,
  complainant_phone TEXT,
  complainant_address TEXT,
  offense_type TEXT NOT NULL,
  offense_description TEXT NOT NULL,
  incident_date TIMESTAMP WITH TIME ZONE,
  incident_location TEXT,
  accused_name TEXT,
  accused_description TEXT,
  status TEXT NOT NULL DEFAULT 'registered',
  police_station_id UUID REFERENCES public.police_stations(id),
  officer_id UUID NOT NULL,
  sos_alert_id UUID REFERENCES public.sos_alerts(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.fir_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Police can view FIRs" ON public.fir_reports FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'police'));
CREATE POLICY "Police can create FIRs" ON public.fir_reports FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'police') AND auth.uid() = officer_id);
CREATE POLICY "Police can update FIRs" ON public.fir_reports FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'police'));
CREATE POLICY "Admins can view all FIRs" ON public.fir_reports FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage all FIRs" ON public.fir_reports FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Allow police to view forwarded SOS alerts
CREATE POLICY "Police can view forwarded SOS alerts" ON public.sos_alerts FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'police') AND forwarded_to_police = true);

-- Triggers for updated_at
CREATE TRIGGER update_police_stations_updated_at BEFORE UPDATE ON public.police_stations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_police_signup_requests_updated_at BEFORE UPDATE ON public.police_signup_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_fir_reports_updated_at BEFORE UPDATE ON public.fir_reports FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
