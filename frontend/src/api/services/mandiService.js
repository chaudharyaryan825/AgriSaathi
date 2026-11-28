import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { getNearestMandiForDistrict } from "../../mocks/mandi";
import { CROP_DATABASE } from "../../mocks/cropDatabase";

// Small deterministic "price movement" so repeat views feel alive without
// being random noise — swap for real AGMARKNET daily deltas later.
function changePctFor(mandiName, crop) {
  const seed = (mandiName + crop).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return Math.round(((seed % 9) - 4) * 10) / 10; // -4.0 .. +4.0
}

/**
 * GET /api/mandi/prices?crop={crop}&district={district}
 * Spring Boot controller: MandiPriceController (backed by AGMARKNET sync job).
 * Returns mandis near the user's district, nearest first, each with a
 * reference price for the given crop. If the district isn't covered yet,
 * returns [] so the UI can ask the user to confirm their district instead
 * of showing a fabricated mandi.
 */
export async function getMandiPrices(crop, district, state, lat, lng) {
  if (USE_MOCKS) {
    const mandis = getNearestMandiForDistrict(district);
    if (!mandis) return mockDelay([]);
    const cropInfo = CROP_DATABASE.find((c) => c.name === crop);
    const basePrice = cropInfo?.marketPriceQtl ?? 0;
    const rows = mandis.map((m) => {
      const changePct = changePctFor(m.mandiName, crop);
      return {
        ...m,
        priceQtl: Math.round(basePrice * (1 + changePct / 100)),
        changePct,
      };
    });
    return mockDelay(rows);
  }
  const { data } = await apiClient.get("/mandi/prices", { params: { crop, district, state, lat, lng }, timeout: 20000 });
  return data;
}

/** POST /api/mandi/alerts  { userId, crop, thresholdPct } */
export async function subscribeToPriceAlert(userId, crop, thresholdPct = 3) {
  if (USE_MOCKS) return mockDelay({ subscribed: true, crop, thresholdPct });
  const { data } = await apiClient.post("/mandi/alerts", { userId, crop, thresholdPct });
  return data;
}

/**
 * GET /api/mandi/history?crop=&district=&state=&days=
 * Day-by-day prices from the app's own saved snapshots (the government feed only serves today).
 * Not available in mock mode: returns null.
 */
export async function getPriceHistory(crop, district, state, days = 10) {
  if (USE_MOCKS) return null;
  const { data } = await apiClient.get("/mandi/history", { params: { crop, district, state, days }, timeout: 20000 });
  return data;
}

/**
 * GET /api/mandi/state-average?crop=&state=
 * Simple average of today's prices for the crop across the state's reporting markets (a fallback when the
 * farmer's area has none). Not a yearly average. Not available in mock mode: returns null.
 */
export async function getStateAverage(crop, state) {
  if (USE_MOCKS || !state) return null;
  const { data } = await apiClient.get("/mandi/state-average", { params: { crop, state }, timeout: 30000 });
  return data;
}
