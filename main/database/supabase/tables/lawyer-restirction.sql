
-- Fix: Restrict lawyers table SELECT to authenticated users only
DROP POLICY IF EXISTS "Anyone can view lawyers" ON public.lawyers;
CREATE POLICY "Authenticated users can view lawyers"
ON public.lawyers
FOR SELECT
TO authenticated
USING (true);

-- Fix: Restrict medical_counsellors table SELECT to authenticated users only
DROP POLICY IF EXISTS "Anyone can view counsellors" ON public.medical_counsellors;
CREATE POLICY "Authenticated users can view counsellors"
ON public.medical_counsellors
FOR SELECT
TO authenticated
USING (true);
