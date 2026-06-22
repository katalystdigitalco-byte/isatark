-- Create cases table for tracking user's legal cases
CREATE TABLE public.cases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  case_number TEXT,
  case_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  court_name TEXT,
  next_hearing_date DATE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lawyers directory table
CREATE TABLE public.lawyers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  experience_years INTEGER,
  location TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  rating NUMERIC(2,1) DEFAULT 0,
  verified BOOLEAN DEFAULT false,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create documents table for user's legal documents
CREATE TABLE public.documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  case_id UUID REFERENCES public.cases(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Cases policies (users can only access their own cases)
CREATE POLICY "Users can view their own cases" 
ON public.cases FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own cases" 
ON public.cases FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cases" 
ON public.cases FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cases" 
ON public.cases FOR DELETE 
USING (auth.uid() = user_id);

-- Lawyers policies (public read access)
CREATE POLICY "Anyone can view lawyers" 
ON public.lawyers FOR SELECT 
USING (true);

-- Documents policies (users can only access their own documents)
CREATE POLICY "Users can view their own documents" 
ON public.documents FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own documents" 
ON public.documents FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own documents" 
ON public.documents FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own documents" 
ON public.documents FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for updating timestamps
CREATE TRIGGER update_cases_updated_at
BEFORE UPDATE ON public.cases
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_documents_updated_at
BEFORE UPDATE ON public.documents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for legal documents
INSERT INTO storage.buckets (id, name, public) VALUES ('legal-documents', 'legal-documents', false);

-- Storage policies for legal documents
CREATE POLICY "Users can view their own documents" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'legal-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own documents" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'legal-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own documents" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'legal-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Insert sample lawyers data
INSERT INTO public.lawyers (name, specialization, experience_years, location, phone, email, rating, verified, bio) VALUES
('Adv. Priya Sharma', 'Criminal Law', 15, 'Delhi', '+91 98765 43210', 'priya.sharma@lawfirm.in', 4.8, true, 'Experienced criminal defense attorney with expertise in IPC and CrPC matters.'),
('Adv. Rajesh Kumar', 'Family Law', 12, 'Mumbai', '+91 87654 32109', 'rajesh.kumar@legal.in', 4.6, true, 'Specializes in divorce, custody, and matrimonial disputes.'),
('Adv. Anita Desai', 'Consumer Rights', 8, 'Bangalore', '+91 76543 21098', 'anita.desai@advocates.in', 4.5, true, 'Consumer protection advocate with successful track record.'),
('Adv. Mohammed Khan', 'Cyber Law', 10, 'Hyderabad', '+91 65432 10987', 'm.khan@cyberlaw.in', 4.7, true, 'IT Act specialist handling cyber crimes and digital disputes.'),
('Adv. Sunita Patel', 'Labor Law', 20, 'Ahmedabad', '+91 54321 09876', 'sunita.patel@laborlaw.in', 4.9, true, 'Senior labor law expert for employment disputes and workers rights.');