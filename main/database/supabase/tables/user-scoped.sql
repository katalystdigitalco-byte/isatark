
-- Allow authenticated users to insert their own lawyer registration (unverified)
CREATE POLICY "Users can register as lawyer"
ON public.lawyers
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND verified = false
);

-- Allow authenticated users to insert their own counsellor registration (unverified)  
CREATE POLICY "Users can register as counsellor"
ON public.medical_counsellors
FOR INSERT
TO authenticated
WITH CHECK (
  verified = false
);
