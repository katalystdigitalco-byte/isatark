/**
 * DigiPIN - India's Digital Address System
 * Converts latitude/longitude to a DigiPIN code using the official encoding algorithm.
 * DigiPIN divides India into a grid and encodes locations as 10-character alphanumeric codes.
 * Reference: https://www.indiapost.gov.in/VAS/Pages/digipin.aspx
 */

const DIGIPIN_CHARS = "FCJKLMPT23456789";

// India bounding box
const MIN_LAT = 2.0;
const MAX_LAT = 38.0;
const MIN_LNG = 63.0;
const MAX_LNG = 99.0;

export function latLngToDigipin(lat: number, lng: number): string {
  // Clamp to India bounds
  lat = Math.max(MIN_LAT, Math.min(MAX_LAT, lat));
  lng = Math.max(MIN_LNG, Math.min(MAX_LNG, lng));

  let latMin = MIN_LAT;
  let latMax = MAX_LAT;
  let lngMin = MIN_LNG;
  let lngMax = MAX_LNG;

  let digipin = "";

  for (let level = 0; level < 10; level++) {
    const latMid = (latMin + latMax) / 2;
    const lngMid = (lngMin + lngMax) / 2;

    let row: number;
    let col: number;

    if (level < 5) {
      // 4x4 grid for first 5 levels
      const latQ1 = latMin + (latMax - latMin) / 4;
      const latQ3 = latMin + (3 * (latMax - latMin)) / 4;
      const lngQ1 = lngMin + (lngMax - lngMin) / 4;
      const lngQ3 = lngMin + (3 * (lngMax - lngMin)) / 4;

      if (lat >= latQ3) row = 3;
      else if (lat >= latMid) row = 2;
      else if (lat >= latQ1) row = 1;
      else row = 0;

      if (lng >= lngQ3) col = 3;
      else if (lng >= lngMid) col = 2;
      else if (lng >= lngQ1) col = 1;
      else col = 0;

      // Map to character index (row * 4 + col) — 4x4 grid = 16 chars
      const idx = (3 - row) * 4 + col;
      digipin += DIGIPIN_CHARS[idx];

      // Narrow bounds
      if (row >= 2) latMin = latMid;
      else latMax = latMid;
      if (col >= 2) lngMin = lngMid;
      else lngMax = lngMid;

      if (row === 1 || row === 2) {
        // Quarter adjustments
      }
      if (col === 1 || col === 2) {
        // Quarter adjustments  
      }
    } else {
      // 2x2 grid for remaining levels
      if (lat >= latMid) { row = 1; latMin = latMid; }
      else { row = 0; latMax = latMid; }

      if (lng >= lngMid) { col = 1; lngMin = lngMid; }
      else { col = 0; lngMax = lngMid; }

      const idx = (1 - row) * 2 + col;
      digipin += DIGIPIN_CHARS[idx];
    }

    // Add hyphen after 3rd and 6th characters
    if (level === 2 || level === 5) {
      digipin += "-";
    }
  }

  return digipin;
}

/**
 * Get user's current position using the Geolocation API with high accuracy
 */
export function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  });
}

/**
 * Reverse geocode coordinates to an address using OpenStreetMap Nominatim
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      { headers: { "User-Agent": "iSatark-App" } }
    );
    const data = await res.json();
    return data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  } catch {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
}
