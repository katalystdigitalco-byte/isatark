-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user', 'lawyer', 'counsellor');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert roles"
ON public.user_roles
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update roles"
ON public.user_roles
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
ON public.user_roles
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Create medical_counsellors table
CREATE TABLE public.medical_counsellors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  location TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  bio TEXT,
  avatar_url TEXT,
  experience_years INTEGER,
  rating NUMERIC DEFAULT 0,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.medical_counsellors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view counsellors"
ON public.medical_counsellors
FOR SELECT
USING (true);

CREATE POLICY "Admins can insert counsellors"
ON public.medical_counsellors
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update counsellors"
ON public.medical_counsellors
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete counsellors"
ON public.medical_counsellors
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Create appointments table
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE CASCADE,
  counsellor_id UUID REFERENCES public.medical_counsellors(id) ON DELETE CASCADE,
  case_id UUID REFERENCES public.cases(id) ON DELETE SET NULL,
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own appointments"
ON public.appointments
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Lawyers can view their appointments"
ON public.appointments
FOR SELECT
USING (
  lawyer_id IN (
    SELECT l.id FROM public.lawyers l
    WHERE public.has_role(auth.uid(), 'lawyer')
  )
);

CREATE POLICY "Users can create appointments"
ON public.appointments
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their appointments"
ON public.appointments
FOR UPDATE
USING (auth.uid() = user_id);

-- Create chatbot_config table for admin to manage
CREATE TABLE public.chatbot_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_by UUID
);

ALTER TABLE public.chatbot_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read chatbot config"
ON public.chatbot_config
FOR SELECT
USING (true);

CREATE POLICY "Admins can modify chatbot config"
ON public.chatbot_config
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create court_cases table for public case tracking
CREATE TABLE public.court_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number TEXT NOT NULL,
  case_title TEXT NOT NULL,
  court_type TEXT NOT NULL, -- 'district', 'high_court', 'supreme_court'
  court_name TEXT NOT NULL,
  state TEXT NOT NULL,
  district TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  filing_date DATE,
  next_hearing_date DATE,
  petitioner TEXT,
  respondent TEXT,
  judge_name TEXT,
  case_category TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.court_cases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view court cases"
ON public.court_cases
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage court cases"
ON public.court_cases
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Add trigger for updated_at on appointments
CREATE TRIGGER update_appointments_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on chatbot_config
CREATE TRIGGER update_chatbot_config_updated_at
BEFORE UPDATE ON public.chatbot_config
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on court_cases
CREATE TRIGGER update_court_cases_updated_at
BEFORE UPDATE ON public.court_cases
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update lawyers table to link with user accounts
ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS user_id UUID;

-- Add policy for lawyers to update their own profile
CREATE POLICY "Lawyers can update their own profile"
ON public.lawyers
FOR UPDATE
USING (auth.uid() = user_id);

-- Add policy for admins to manage lawyers
CREATE POLICY "Admins can insert lawyers"
ON public.lawyers
FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update lawyers"
ON public.lawyers
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete lawyers"
ON public.lawyers
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));