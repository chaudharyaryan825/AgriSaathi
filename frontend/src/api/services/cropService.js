import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { getRankedRecommendations } from "../../lib/recommendationEngine";
import { CROP_DATABASE } from "../../mocks/cropDatabase";

/**
 * GET /api/crops/recommendations?landId={landId}
 * Spring Boot controller: CropRecommendationController
 *
 * Real backend contract: given a landId, the service looks up the
 * farmer's saved LandProfile (soil, water, location, acreage) and
 * returns a ranked list computed server-side. Locally (mock mode) we
 * run the same scoring logic client-side in recommendationEngine.js
 * against the profile passed in, so swapping USE_MOCKS=false later
 * requires no UI changes — only the ranking now happens on the server.
 *
 * @param {object} profile - { soilType, waterLevel, state, landAcres }
 */
export async function getCropRecommendations(profile) {
  if (USE_MOCKS) return mockDelay(getRankedRecommendations(profile));
  if (!profile?.landId) throw new Error("Your farm profile is missing. Complete onboarding before requesting crop recommendations.");
  const { data } = await apiClient.get("/crops/recommendations", {
    params: { landId: profile?.landId },
  });
  return data;
}

/** GET /api/crops/zone-info?landId={landId} */
export async function getZoneInfo(profile) {
  if (USE_MOCKS) {
    return mockDelay({
      soilType: profile?.soilType || "Not specified",
      season: "Rabi",
      agroClimaticZone: profile?.state ? `${profile.state} plains` : "Upper Gangetic Plains",
    });
  }
  const { data } = await apiClient.get("/crops/zone-info", {
    params: { landId: profile?.landId },
  });
  return data;
}

let referenceCache = null;

/** GET /api/crops/reference: yield/cost per acre for every crop (cached for the session). */
export async function getCropReference() {
  if (referenceCache) return referenceCache;
  if (USE_MOCKS) {
    referenceCache = CROP_DATABASE.map((c) => ({
      name: c.name, emoji: c.emoji, baseYieldQtlPerAcre: c.baseYieldQtlPerAcre,
      costPerAcre: c.costPerAcre, referencePriceQtl: c.marketPriceQtl,
    }));
    return referenceCache;
  }
  const { data } = await apiClient.get("/crops/reference");
  referenceCache = Array.isArray(data) ? data : [];
  return referenceCache;
}
