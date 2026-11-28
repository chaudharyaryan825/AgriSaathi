import { CROP_DATABASE, WATER_LEVELS } from "../mocks/cropDatabase";

/**
 * Combines soil fit + water fit + regional popularity + profitability
 * into one ranked list, instead of trusting a single ML class label.
 * Each weight below is intentionally simple/tunable — swap in a real
 * ML-scored soil/climate suitability number here later without
 * changing the UI, since the UI only reads score/label/why fields.
 */

const waterScoreFor = (levelValue) =>
  WATER_LEVELS.find((w) => w.value === levelValue)?.score ?? 2;

function soilFit(crop, userSoil) {
  if (!userSoil || userSoil === "I don't know" || userSoil === "Other") return 0.6;
  return crop.soilTypes.includes(userSoil) ? 1 : 0.35;
}

function waterFit(crop, userWaterScore) {
  // crop.waterNeed is 1-3, userWaterScore is ~1-3. Closer (or user has
  // *more* water than needed) is better; needing more than available
  // is penalised harder than having water to spare.
  const diff = userWaterScore - crop.waterNeed;
  if (diff >= 0) return Math.max(0.7, 1 - diff * 0.08);
  return Math.max(0.15, 1 + diff * 0.35);
}

function regionFit(crop, userState) {
  if (!userState) return 0.5;
  return crop.popularStates.includes(userState) ? 1 : 0.4;
}

function computeEconomics(crop, landAcres) {
  const yieldQtl = crop.baseYieldQtlPerAcre * landAcres;
  const revenue = yieldQtl * crop.marketPriceQtl;
  const cost = crop.costPerAcre * landAcres;
  const profit = revenue - cost;
  const profitPerAcre = profit / (landAcres || 1);
  return { yieldQtl, revenue, cost, profit, profitPerAcre };
}

function profitLabel(profitPerAcre) {
  if (profitPerAcre >= 30000) return { label: "High Profit Potential", emoji: "💰💰💰" };
  if (profitPerAcre >= 15000) return { label: "Medium Profit Potential", emoji: "💰💰" };
  return { label: "Lower Profit Potential", emoji: "💰" };
}

function matchLabel(score) {
  if (score >= 0.85) return { label: "Excellent Match", emoji: "⭐" };
  if (score >= 0.68) return { label: "Very Good Match", emoji: "⭐" };
  if (score >= 0.5) return { label: "Good Match", emoji: "👍" };
  if (score >= 0.35) return { label: "Moderate Match", emoji: "⚠️" };
  return { label: "Poor Match", emoji: "❌" };
}

function waterLabel(need) {
  if (need >= 3) return { label: "High", dots: "💧💧💧" };
  if (need === 2) return { label: "Medium", dots: "💧💧" };
  return { label: "Low", dots: "💧" };
}

function riskLabel(level) {
  if (level >= 3) return { label: "Higher Risk", dot: "🔴" };
  if (level === 2) return { label: "Moderate Risk", dot: "🟡" };
  return { label: "Low Risk", dot: "🟢" };
}

function buildWhy(crop, { userState, sFit, wFit, rFit }) {
  const parts = [];
  parts.push(
    sFit >= 0.85
      ? `your soil is a strong match for ${crop.name.toLowerCase()}`
      : sFit >= 0.5
      ? `your soil works reasonably well for ${crop.name.toLowerCase()}`
      : `it can still grow in your soil, though it isn't the ideal type`
  );
  parts.push(
    wFit >= 0.85
      ? `your water availability comfortably covers its needs`
      : wFit >= 0.5
      ? `your water supply should be enough with careful scheduling`
      : `it may be stretched by your current water availability`
  );
  if (rFit >= 0.9) {
    parts.push(`it's widely grown and well understood in ${userState || "your area"}`);
  }
  const sentence = parts.join(", and ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
}

/**
 * @param {object} profile - { soilType, waterLevel (value from WATER_LEVELS), state, landAcres }
 * @returns {Array} ranked crop recommendations, richest-first, ready for the UI
 */
export function getRankedRecommendations(profile) {
  const { soilType, waterLevel, state, landAcres = 1 } = profile || {};
  const userWaterScore = waterScoreFor(waterLevel);

  const scored = CROP_DATABASE.map((crop) => {
    const sFit = soilFit(crop, soilType);
    const wFit = waterFit(crop, userWaterScore);
    const rFit = regionFit(crop, state);
    const econ = computeEconomics(crop, landAcres);
    // Profitability normalised roughly against a 60k/acre profit ceiling.
    const profitFit = Math.min(1, Math.max(0.1, econ.profitPerAcre / 60000));

    const score =
      sFit * 0.32 + wFit * 0.3 + rFit * 0.13 + profitFit * 0.25;

    return {
      ...crop,
      score,
      matchLabel: matchLabel(score),
      waterLabel: waterLabel(crop.waterNeed),
      riskLabelInfo: riskLabel(crop.riskLevel),
      profitInfo: { ...profitLabel(econ.profitPerAcre), ...econ },
      why: buildWhy(crop, {
        userSoil: soilType,
        userState: state,
        sFit,
        wFit,
        rFit,
      }),
      isPopularInRegion: state ? crop.popularStates.includes(state) : false,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5).map((c, i) => ({ ...c, rank: i + 1 }));
}

export const RANK_TAGS = [
  "Best Overall",
  "Very Good Choice",
  "Good Alternative",
  "Alternative",
  "Alternative",
];
