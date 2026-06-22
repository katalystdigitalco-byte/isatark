// @ts-ignore
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Station {
  name: string;
  latitude: number;
  longitude: number;
  distance_meters: number;
  phone: string | null;
  address: string | null;
  operator: string | null;
  source: "google" | "osm";
  place_id?: string;
  rating?: number | null;
  maps_url?: string;
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchFromGoogle(lat: number, lon: number, radius: number, apiKey: string): Promise<Station[]> {
  // Google Places Nearby Search — police type
  const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lon}&radius=${radius}&type=police&key=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Google Places API status ${res.status}`);
  }
  const data = await res.json();

  if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(`Google Places error: ${data.status} ${data.error_message || ""}`);
  }

  const results = Array.isArray(data.results) ? data.results : [];

  return results.map((r: any): Station => {
    const elLat = r.geometry?.location?.lat;
    const elLon = r.geometry?.location?.lng;
    const distance = haversine(lat, lon, elLat, elLon);
    return {
      name: r.name || "Police Station",
      latitude: elLat,
      longitude: elLon,
      distance_meters: Math.round(distance),
      phone: null, // Phone requires Place Details (extra cost) — left null
      address: r.vicinity || r.formatted_address || null,
      operator: null,
      source: "google",
      place_id: r.place_id,
      rating: typeof r.rating === "number" ? r.rating : null,
      maps_url: r.place_id
        ? `https://www.google.com/maps/place/?q=place_id:${r.place_id}`
        : `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
    };
  });
}

async function fetchFromOverpass(lat: number, lon: number, radius: number): Promise<Station[]> {
  const overpassQuery = `
    [out:json][timeout:10];
    (
      node["amenity"="police"](around:${radius},${lat},${lon});
      way["amenity"="police"](around:${radius},${lat},${lon});
      relation["amenity"="police"](around:${radius},${lat},${lon});
    );
    out center body;
  `;

  const overpassRes = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: `data=${encodeURIComponent(overpassQuery)}`,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  if (!overpassRes.ok) {
    throw new Error(`Overpass API status ${overpassRes.status}`);
  }

  const overpassData = await overpassRes.json();
  const elements = Array.isArray(overpassData.elements) ? overpassData.elements : [];

  return elements
    .map((el: any): Station | null => {
      const elLat = el.lat || el.center?.lat;
      const elLon = el.lon || el.center?.lon;
      if (typeof elLat !== "number" || typeof elLon !== "number") return null;
      const tags = el.tags || {};
      const distance = haversine(lat, lon, elLat, elLon);
      return {
        name: tags.name || "Police Station",
        latitude: elLat,
        longitude: elLon,
        distance_meters: Math.round(distance),
        phone: tags.phone || tags["contact:phone"] || null,
        address: tags["addr:full"] || tags["addr:street"] || null,
        operator: tags.operator || null,
        source: "osm",
        maps_url: `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
      };
    })
    .filter((s: Station | null): s is Station => s !== null);
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();

    const lat = parseFloat(body.latitude);
    const lon = parseFloat(body.longitude);
    let rad = Math.min(Math.max(parseInt(body.radius) || 5000, 500), 50000);

    if (isNaN(lat) || lat < -90 || lat > 90 || isNaN(lon) || lon < -180 || lon > 180) {
      return new Response(
        JSON.stringify({ error: "Invalid coordinates. Latitude must be -90 to 90, longitude -180 to 180." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const GOOGLE_MAPS_API_KEY = Deno.env.get("GOOGLE_MAPS_API_KEY");

    let stations: Station[] = [];
    let providerUsed: "google" | "osm" | "none" = "none";
    let providerError: string | null = null;

    // 1. Try Google Maps first (much better coverage in India)
    if (GOOGLE_MAPS_API_KEY) {
      try {
        // Expand radius progressively if no results found
        for (const r of [rad, 10000, 25000, 50000]) {
          const results = await fetchFromGoogle(lat, lon, r, GOOGLE_MAPS_API_KEY);
          if (results.length > 0) {
            stations = results;
            rad = r;
            break;
          }
        }
        providerUsed = stations.length > 0 ? "google" : "none";
      } catch (err) {
        providerError = err instanceof Error ? err.message : String(err);
        console.error("Google Places failed, falling back to OSM:", providerError);
      }
    } else {
      console.warn("GOOGLE_MAPS_API_KEY not configured — falling back to OSM Overpass.");
    }

    // 2. Fallback to OpenStreetMap Overpass if Google had no results or failed
    if (stations.length === 0) {
      try {
        for (const r of [rad, 10000, 25000, 50000]) {
          const results = await fetchFromOverpass(lat, lon, r);
          if (results.length > 0) {
            stations = results;
            rad = r;
            providerUsed = "osm";
            break;
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Overpass also failed:", msg);
        providerError = providerError ? `${providerError}; OSM: ${msg}` : msg;
      }
    }

    stations.sort((a, b) => a.distance_meters - b.distance_meters);

    return new Response(
      JSON.stringify({
        stations: stations.slice(0, 10),
        provider: providerUsed,
        radius_used: rad,
        ...(providerError ? { warning: providerError } : {}),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    const msg = error instanceof Error ? error.message : "Failed to fetch nearby police stations";
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
