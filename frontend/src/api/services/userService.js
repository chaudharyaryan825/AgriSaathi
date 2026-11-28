import { apiClient, USE_MOCKS, mockDelay } from "../client";
import { mockUser } from "../../mocks/user";

/** GET /api/users/me */
export async function getCurrentUser() {
  if (USE_MOCKS) return mockDelay(mockUser);
  const { data } = await apiClient.get("/users/me");
  return data;
}

/**
 * POST /api/users  (onboarding submit)
 * body: { name, language, location, landAcres, incomeBand, pastCrops }
 */
export async function createOrUpdateProfile(profile) {
  if (USE_MOCKS) return mockDelay({ ...mockUser, ...profile, id: mockUser.id });
  const { data } = await apiClient.post("/users", profile);
  return data;
}

/** DELETE /api/users/me: permanently deletes the account and its stored data. */
export async function deleteAccount() {
  if (USE_MOCKS) return mockDelay({ deleted: true });
  await apiClient.delete("/users/me");
  return { deleted: true };
}
