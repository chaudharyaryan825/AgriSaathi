// Nearest-mandi lookup keyed by district (plain name, matches Onboarding's
// DISTRICTS_BY_STATE). In production this comes from a mandi directory
// service keyed by geo-coordinates; here it's a small curated table plus
// a clearly-labelled generic fallback so we never invent a specific mandi
// for a place we have no real data on.
export const MANDI_BY_DISTRICT = {
  Bareilly: [
    { mandiName: "Bareilly Mandi Samiti", distanceKm: 6, tradedCrops: ["Wheat", "Mustard", "Sugarcane"] },
    { mandiName: "Aonla Mandi", distanceKm: 24, tradedCrops: ["Sugarcane", "Wheat"] },
    { mandiName: "Faridpur Mandi", distanceKm: 31, tradedCrops: ["Wheat", "Gram (Chana)"] },
  ],
  Shahjahanpur: [
    { mandiName: "Shahjahanpur Anaj Mandi", distanceKm: 9, tradedCrops: ["Wheat", "Sugarcane"] },
    { mandiName: "Tilhar Mandi", distanceKm: 26, tradedCrops: ["Mustard", "Wheat"] },
  ],
  Rampur: [
    { mandiName: "Rampur Mandi Samiti", distanceKm: 8, tradedCrops: ["Wheat", "Sugarcane", "Mustard"] },
  ],
  Meerut: [
    { mandiName: "Meerut Anaj Mandi", distanceKm: 5, tradedCrops: ["Wheat", "Sugarcane"] },
    { mandiName: "Mawana Mandi", distanceKm: 28, tradedCrops: ["Sugarcane"] },
  ],
  Jaipur: [
    { mandiName: "Jaipur Krishi Upaj Mandi", distanceKm: 11, tradedCrops: ["Mustard", "Bajra (Pearl Millet)", "Wheat"] },
  ],
  Ludhiana: [
    { mandiName: "Ludhiana Grain Market", distanceKm: 7, tradedCrops: ["Wheat", "Potato"] },
    { mandiName: "Khanna Mandi", distanceKm: 32, tradedCrops: ["Wheat"] },
  ],
  Karnal: [
    { mandiName: "Karnal Anaj Mandi", distanceKm: 6, tradedCrops: ["Wheat", "Potato", "Mustard"] },
  ],
  // Distances from Lehara (Nehra) village, straight line.
  Darbhanga: [
    { mandiName: "Darbhanga", district: "Darbhanga", distanceKm: 21, tradedCrops: [] },
    { mandiName: "Bahadurpur (Ekmi Ghat)", district: "Darbhanga", distanceKm: 21, tradedCrops: [] },
    { mandiName: "Madhubani", district: "Madhubani", distanceKm: 23, tradedCrops: [] },
  ],
  Indore: [
    { mandiName: "Indore Chhawni Mandi", distanceKm: 10, tradedCrops: ["Gram (Chana)", "Wheat", "Mustard"] },
  ],
};

/** Returns nearest-first mandi list for a district, or null if we don't
 * have real data for it yet (caller should ask the user to confirm their
 * district rather than showing a made-up mandi). */
export function getNearestMandiForDistrict(district) {
  const list = MANDI_BY_DISTRICT[district];
  if (!list) return null;
  return [...list].sort((a, b) => a.distanceKm - b.distanceKm);
}
