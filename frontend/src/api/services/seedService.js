import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { mockSeeds } from "../../mocks/seeds";

/**
 * GET /api/seeds?crop={crop}&districtId={districtId}
 * Spring Boot controller: SeedAdvisorController
 */
export async function getSeedRecommendations(crop, districtId) {
  if (USE_MOCKS) return mockDelay(mockSeeds[crop] || []);
  const { data } = await apiClient.get("/seeds", {
    params: { crop, districtId },
  });
  return data;
}
