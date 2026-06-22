-- Allow admins to delete SOS alerts (used for clearing resolved alerts from dashboards)
CREATE POLICY "Admins can delete SOS alerts"
ON public.sos_alerts
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));