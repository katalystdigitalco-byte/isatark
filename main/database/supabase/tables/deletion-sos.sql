-- Police can also delete resolved SOS alerts (cleanup from their dashboard)
CREATE POLICY "Police can delete resolved SOS alerts"
ON public.sos_alerts
FOR DELETE
TO authenticated
USING (
  has_role(auth.uid(), 'police'::app_role)
  AND status = 'resolved'
);