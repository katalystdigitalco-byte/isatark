import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface NearbyPoliceStation {
  name: string;
  latitude?: number;
  longitude?: number;
  distance_meters: number;
  phone: string | null;
  address: string | null;
  operator?: string | null;
  source?: "google" | "osm";
  place_id?: string;
  rating?: number | null;
  maps_url?: string;
}

interface FetchOptions {
  /** Persist back to sos_alerts.nearby_police_stations when an alertId is provided. */
  alertId?: string;
  /** Initial radius in meters (clamped 500–50000). */
  radius?: number;
  /** Toast on success/failure. Defaults to true. */
  showToast?: boolean;
}

/**
 * Hook to (re)fetch nearby police stations for a given coordinate via the
 * `nearby-police-stations` edge function (Google Places + OSM fallback).
 * Optionally persists the result back to the sos_alerts row so other portals
 * (admin/police) see the same data.
 */
export function useNearbyPoliceStations() {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const fetchStations = async (
    latitude: number,
    longitude: number,
    options: FetchOptions = {}
  ): Promise<NearbyPoliceStation[] | null> => {
    const { alertId, radius = 5000, showToast = true } = options;
    setLoadingId(alertId ?? "__inline__");

    try {
      const { data, error } = await supabase.functions.invoke("nearby-police-stations", {
        body: { latitude, longitude, radius },
      });

      if (error) throw error;

      const stations = (data?.stations || []) as NearbyPoliceStation[];

      if (alertId) {
        // Persist so other portals (admin/police) see the same list
        const { error: updateError } = await supabase
          .from("sos_alerts")
          .update({ nearby_police_stations: stations as any })
          .eq("id", alertId);
        if (updateError) {
          console.warn("Failed to persist nearby stations:", updateError);
        }
      }

      if (showToast) {
        if (stations.length === 0) {
          toast.warning("No police stations found within 50km", {
            description: "Try contacting 112 directly.",
          });
        } else {
          toast.success(`Found ${stations.length} nearby police station${stations.length > 1 ? "s" : ""}`, {
            description: data?.provider === "google"
              ? "Powered by Google Maps"
              : "From OpenStreetMap",
          });
        }
      }

      return stations;
    } catch (err: any) {
      console.error("Failed to fetch nearby stations:", err);
      if (showToast) {
        toast.error("Failed to find nearby police stations", {
          description: err?.message || "Please try again.",
        });
      }
      return null;
    } finally {
      setLoadingId(null);
    }
  };

  return { fetchStations, loadingId, isLoading: loadingId !== null };
}
