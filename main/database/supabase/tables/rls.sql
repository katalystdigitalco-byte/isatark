
-- Drop the old counsellor registration policy and recreate with user_id check
DROP POLICY IF EXISTS "Users can register as counsellor" ON public.medical_counsellors;

CREATE POLICY "Users can register as counsellor"
ON public.medical_counsellors
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND verified = false
);
