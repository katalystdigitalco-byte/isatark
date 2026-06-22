-- Auto-forward all new SOS alerts to police by default
ALTER TABLE public.sos_alerts ALTER COLUMN forwarded_to_police SET DEFAULT true;
ALTER TABLE public.sos_alerts ALTER COLUMN forwarded_at SET DEFAULT now();

-- Backfill existing active alerts so they show on the police dashboard
UPDATE public.sos_alerts
SET forwarded_to_police = true,
    forwarded_at = COALESCE(forwarded_at, created_at)
WHERE forwarded_to_police = false;

-- Add review notes (approval/rejection comments) for professional approval workflows
ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS review_notes text;
ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS reviewed_by uuid;
ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;

ALTER TABLE public.medical_counsellors ADD COLUMN IF NOT EXISTS review_notes text;
ALTER TABLE public.medical_counsellors ADD COLUMN IF NOT EXISTS reviewed_by uuid;
ALTER TABLE public.medical_counsellors ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;

ALTER TABLE public.police_signup_requests ADD COLUMN IF NOT EXISTS review_notes text;