import { apiClient, USE_MOCKS } from "../client";

/**
 * GET /api/mandi/board?district=&state=&lat=&lng=
 * Everything reported for the farmer's district today (or the nearest reporting districts).
 * Not available in mock mode: returns null so the UI can say so.
 */
const cache = new Map();
const TTL_MS = 10 * 60 * 1000;

export async function getMarketBoard(district, state, lat, lng) {
  if (USE_MOCKS) return null;
  const key = [district, state, lat, lng].join("|");
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const { data } = await apiClient.get("/mandi/board", { params: { district, state, lat, lng }, timeout: 30000 });
  cache.set(key, { at: Date.now(), value: data });
  return data;
}
