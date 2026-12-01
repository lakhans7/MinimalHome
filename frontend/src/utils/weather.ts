import * as Location from "expo-location";

export type Weather = {
  tempC: number;
  label: string;
};

// Maps WMO weather codes (returned by Open-Meteo) to a short human label.
function labelForCode(code: number): string {
  if (code === 0) return "Clear";
  if (code === 1) return "Mostly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "—";
}

/**
 * Fetches current weather for the device location using the free, keyless
 * Open-Meteo API. Returns null if location permission is denied or the
 * request fails — callers should treat null as "weather unavailable".
 */
export async function fetchWeather(): Promise<Weather | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;

    const pos =
      (await Location.getLastKnownPositionAsync()) ??
      (await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Low,
      }));
    if (!pos) return null;

    const { latitude, longitude } = pos.coords;
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
      `&longitude=${longitude}&current=temperature_2m,weather_code`;

    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`[weather] Open-Meteo returned ${res.status}`);
      return null;
    }
    const json = await res.json();
    const current = json?.current;
    if (!current || typeof current.temperature_2m !== "number") {
      console.warn("[weather] unexpected response shape", json);
      return null;
    }

    return {
      tempC: Math.round(current.temperature_2m),
      label: labelForCode(Number(current.weather_code)),
    };
  } catch (e) {
    // Deliberately swallowed for the caller (lock.tsx treats null as "just
    // hide the weather row"), but silent failure with zero trace is exactly
    // why a real "weather doesn't show up" report is unreproducible after
    // the fact -- log it so the next one isn't a guessing game.
    console.warn("[weather] fetchWeather failed", e);
    return null;
  }
}
