import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentPosition, latLngToDigipin, reverseGeocode } from "@/lib/digipin";
import { toast } from "sonner";

interface SosAlertResult {
  id: string;
  latitude: number;
  longitude: number;
  digipin: string;
  address: string;
}

export function useSosAlert() {
  const [isSending, setIsSending] = useState(false);

  const triggerSos = async (userId?: string): Promise<SosAlertResult | null> => {
    setIsSending(true);

    try {
      // Step 1: Get precise GPS location
      toast.loading("📍 Getting your exact location...", { id: "sos-location" });

      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;

      toast.dismiss("sos-location");

      // Step 2: Generate DigiPIN
      const digipin = latLngToDigipin(latitude, longitude);

      // Step 3: Reverse geocode for readable address
      const address = await reverseGeocode(latitude, longitude);

      // Step 4: Fetch nearby police stations
      toast.loading("🚔 Finding nearby police stations...", { id: "sos-police" });

      let nearbyStations = null;
      try {
        const { data: stationsData, error: stationsError } = await supabase.functions.invoke(
          "nearby-police-stations",
          { body: { latitude, longitude, radius: 5000 } }
        );
        if (!stationsError && stationsData?.stations) {
          nearbyStations = stationsData.stations;
        }
      } catch {
        console.warn("Could not fetch nearby police stations");
      }

      toast.dismiss("sos-police");

      // Step 5: Store SOS alert in database
      // Auto-forward to police so it appears on police dashboard immediately
      const insertPayload = {
        user_id: userId || null,
        latitude,
        longitude,
        digipin,
        address,
        nearby_police_stations: nearbyStations,
        status: "active",
        forwarded_to_police: true,
        forwarded_at: new Date().toISOString(),
      };

      let alertId = "anonymous";

      if (userId) {
        // Authenticated: insert and read back the row
        const { data, error } = await supabase
          .from("sos_alerts")
          .insert(insertPayload)
          .select("id")
          .single();
        if (error) throw error;
        alertId = data.id;
      } else {
        // Anonymous: insert only (RLS blocks reading back without auth)
        const { error } = await supabase
          .from("sos_alerts")
          .insert(insertPayload);
        if (error) throw error;
      }

      toast.success("🚨 SOS Alert Sent!", {
        description: `DigiPIN: ${digipin} — Admin has been notified.`,
        duration: 8000,
      });

      return { id: alertId, latitude, longitude, digipin, address };
    } catch (error: any) {
      toast.dismiss("sos-location");
      toast.dismiss("sos-police");

      if (error?.code === 1) {
        toast.error("Location permission denied", {
          description: "Please enable location access to use SOS.",
        });
      } else if (error?.code === 2) {
        toast.error("Location unavailable", {
          description: "Could not determine your position. Try again.",
        });
      } else if (error?.code === 3) {
        toast.error("Location timeout", {
          description: "Getting location took too long. Try again.",
        });
      } else {
        toast.error("SOS Alert Failed", {
          description: error?.message || "Please try again.",
        });
      }
      return null;
    } finally {
      setIsSending(false);
    }
  };

  return { triggerSos, isSending };
}
