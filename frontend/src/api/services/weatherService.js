import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { mockWeather, mockNotifications } from "../../mocks/weather";
import { findExtraPlaces } from "../../data/extraPlaces";

const WEATHER_CACHE_MS = 30 * 60 * 1000; // weather changes slowly; reuse a result for 30 minutes
const cacheKey = (lat, lng) => `agrisaathi_weather_${Number(lat).toFixed(2)}_${Number(lng).toFixed(2)}`;

function readCache(lat, lng) {
  try {
    const hit = JSON.parse(localStorage.getItem(cacheKey(lat, lng)));
    if (hit && Date.now() - hit.savedAt < WEATHER_CACHE_MS && hit.data?.tempC != null) return hit.data;
  } catch {
    // storage unavailable or corrupt: just fetch again
  }
  return null;
}

function writeCache(lat, lng, data) {
  try {
    localStorage.setItem(cacheKey(lat, lng), JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // storage full or blocked: caching is optional
  }
}

/**
 * Weather comes from Open-Meteo, which limits requests per IP address.
 * The backend runs on a shared cloud IP that often hits that limit, while each
 * visitor's own browser has its own IP. So: cache first, then the browser, and
 * the backend only as a backup.
 */
export async function getWeather(lat, lng) {
  if (USE_MOCKS) return mockDelay(mockWeather);
  const cached = readCache(lat, lng);
  if (cached) return cached;

  try {
    const data = await getWeatherDirect(lat, lng);
    if (data?.tempC != null) {
      writeCache(lat, lng, data);
      return data;
    }
  } catch {
    // fall through: the browser could not reach Open-Meteo, so try the server
  }

  const { data } = await apiClient.get("/weather", { params: { lat, lng } });
  if (data?.tempC == null) throw new Error("Weather data is temporarily unavailable");
  writeCache(lat, lng, data);
  return data;
}

const CONDITION = (code) => {
  if (code === 0) return "Clear sky";
  if (code >= 1 && code <= 3) return "Partly cloudy";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 67) return "Drizzle / rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 95) return "Thunderstorm";
  return "Weather conditions";
};

/** Same shape as the backend's WeatherResponse, fetched from Open-Meteo directly. */
async function getWeatherDirect(lat, lng) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: lat, longitude: lng,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code",
    forecast_days: "7", timezone: "auto",
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data is temporarily unavailable");
  const d = await response.json();
  const c = d.current || {};
  const day = d.daily || {};
  const num = (v) => (typeof v === "number" ? v : null);
  const month = new Date().getMonth(); // 9 = Oct, 10 = Nov
  const rabi = month === 9 || month === 10;
  return {
    location: `${lat}, ${lng}`,
    tempC: num(c.temperature_2m),
    condition: CONDITION(typeof c.weather_code === "number" ? c.weather_code : -1),
    sowingWindow: {
      active: rabi,
      message: rabi ? "Rabi sowing period: check local soil moisture before irrigation." : "Use the local crop calendar and current forecast to plan field work.",
    },
    feelsLikeC: num(c.apparent_temperature),
    humidityPct: num(c.relative_humidity_2m),
    windKph: num(c.wind_speed_10m),
    precipitationMm: num(c.precipitation),
    precipitationProbabilityPct: num(day.precipitation_probability_max?.[0]),
    observedAt: c.time || null,
    forecast: (day.time || []).map((date, i) => ({
      date,
      minC: num(day.temperature_2m_min?.[i]),
      maxC: num(day.temperature_2m_max?.[i]),
      precipitationMm: num(day.precipitation_sum?.[i]),
      precipitationProbabilityPct: num(day.precipitation_probability_max?.[i]),
      weatherCode: num(day.weather_code?.[i]),
    })),
  };
}
export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({ name: query.trim(), count: "20", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Location search is temporarily unavailable");
  const data = await response.json();
  const northStates = ["Uttar Pradesh", "Bihar", "Haryana", "Punjab", "Rajasthan", "Delhi", "Uttarakhand", "Himachal Pradesh", "Jammu and Kashmir", "Jammu & Kashmir", "NCT of Delhi", "National Capital Territory of Delhi", "Chandigarh", "Ladakh"];
  const extra = findExtraPlaces(query).map((p) => ({ name: p.name, district: p.district, state: p.state, lat: p.lat, lng: p.lng, label: `${p.name}, ${p.state}` }));
  const fromApi = (data.results || []).filter(x => x.country_code === "IN" && northStates.includes(x.admin1))
    .map(x => ({ name: x.name, district: x.admin2 || x.name, state: x.admin1, lat: x.latitude, lng: x.longitude, label: [x.name, x.admin1].filter(Boolean).join(", ") }));
  return [...extra, ...fromApi];
}
export async function getNotifications(userId) {
  if (USE_MOCKS) return mockDelay(mockNotifications);
  const { data } = await apiClient.get("/notifications", { params: { userId } });
  return data;
}