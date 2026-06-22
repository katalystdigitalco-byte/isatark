
-- Add user_id column to medical_counsellors for tracking who registered
ALTER TABLE public.medical_counsellors ADD COLUMN IF NOT EXISTS user_id uuid;
