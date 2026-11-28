import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { mockWeather, mockNotifications } from "../../mocks/weather";

export async function getWeather(lat, lng) {
  if (USE_MOCKS) return mockDelay(mockWeather);
  const { data } = await apiClient.get("/weather", { params: { lat, lng } });
  return data;
}
export async function searchLocations(query) {
  if (!query || query.trim().length < 2) return [];
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({ name: query.trim(), count: "20", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Location search is temporarily unavailable");
  const data = await response.json();
  const northStates = ["Uttar Pradesh", "Haryana", "Punjab", "Rajasthan", "Delhi", "Uttarakhand", "Himachal Pradesh", "Jammu and Kashmir", "Jammu & Kashmir", "NCT of Delhi", "National Capital Territory of Delhi", "Chandigarh", "Ladakh"];
  return (data.results || []).filter(x => x.country_code === "IN" && northStates.includes(x.admin1))
    .map(x => ({ name: x.name, district: x.admin2 || x.name, state: x.admin1, lat: x.latitude, lng: x.longitude, label: [x.name, x.admin1].filter(Boolean).join(", ") }));
}
export async function getNotifications(userId) {
  if (USE_MOCKS) return mockDelay(mockNotifications);
  const { data } = await apiClient.get("/notifications", { params: { userId } });
  return data;
}
