import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { mockDiversificationOptions } from "../../mocks/diversification";

/**
 * GET /api/diversification/options?landAcres={landAcres}&incomeBand={incomeBand}
 * Spring Boot controller: DiversificationAdvisorController
 * Ranked using land size + income band, independent of crop choice.
 *
 * NOTE: the personalised scoring (water, soil, region, season, capital) lives in the backend
 * DiversificationEngine. Mock mode (VITE_USE_MOCKS=true) only does the simple land/income ranking below.
 *
 * Mock ranking: options needing more land than the farmer has are pushed
 * down (not hidden — still worth knowing about); for lower income bands,
 * lower-startup-cost options (poultry, beekeeping) are prioritised over
 * higher-capital ones (dairy, agroforestry).
 */
export async function getDiversificationOptions(profile) {
  if (USE_MOCKS) {
    const landAcres = profile?.landAcres ?? 1;
    const lowIncome = ["<1 LPA", "1-3 LPA"].includes(profile?.incomeBand);
    const LOW_STARTUP = ["div_poultry", "div_beekeeping"];

    const ranked = [...mockDiversificationOptions].sort((a, b) => {
      const landPenaltyA = a.id === "div_agroforestry" && landAcres < 1 ? 1 : 0;
      const landPenaltyB = b.id === "div_agroforestry" && landAcres < 1 ? 1 : 0;
      if (landPenaltyA !== landPenaltyB) return landPenaltyA - landPenaltyB;

      if (lowIncome) {
        const aLow = LOW_STARTUP.includes(a.id) ? 0 : 1;
        const bLow = LOW_STARTUP.includes(b.id) ? 0 : 1;
        if (aLow !== bLow) return aLow - bLow;
      }
      return 0;
    });
    return mockDelay(ranked);
  }
  const { data } = await apiClient.get("/diversification/options", {
    params: {
      landAcres: profile?.landAcres,
      incomeBand: profile?.incomeBand,
      waterLevel: profile?.waterLevel,
      irrigationSource: profile?.irrigationSource,
      state: profile?.location?.state,
      district: profile?.location?.district,
      soilType: profile?.soilType,
    },
  });
  return data;
}
