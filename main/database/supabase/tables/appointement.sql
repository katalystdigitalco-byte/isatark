
-- Add RLS policy for counsellors to view their own appointments
CREATE POLICY "Counsellors can view their appointments"
ON public.appointments
FOR SELECT
TO authenticated
USING (
  counsellor_id IN (
    SELECT id FROM public.medical_counsellors WHERE user_id = auth.uid()
  )
);
