// Minimum Support Prices (Rs per quintal), copied from the Union Cabinet (CCEA) announcements:
//  - Rabi Marketing Season (RMS) 2027-28, approved 30 Sep 2026 (replaces RMS 2026-27 for crops sown now)
//  - Kharif Marketing Season (KMS) 2026-27, approved 13 May 2026
// "current" = the MSP that applies to the grain being traded in mandis right now.
// "upcoming" = the MSP already announced for the crop you would sow now.
// UPDATE THIS FILE when the Cabinet announces new MSPs (rabi: ~Oct, kharif: ~May/June).
export const MSP_VERIFIED_ON = "30 Oct 2026";

export const MSP = {
  Wheat: { current: { value: 2585, season: "RMS 2026-27" }, upcoming: { value: 2610, season: "RMS 2027-28" } },
  Mustard: { current: { value: 6200, season: "RMS 2026-27" }, upcoming: { value: 6613, season: "RMS 2027-28" } },
  "Gram (Chana)": { current: { value: 5875, season: "RMS 2026-27" }, upcoming: { value: 5958, season: "RMS 2027-28" } },
  "Lentil (Masoor)": { current: { value: 7000, season: "RMS 2026-27" }, upcoming: { value: 7390, season: "RMS 2027-28" } },
  "Rice (Paddy)": { current: { value: 2441, season: "KMS 2026-27 (common)" } },
  Maize: { current: { value: 2410, season: "KMS 2026-27" } },
  "Bajra (Pearl Millet)": { current: { value: 2900, season: "KMS 2026-27" } },
};

export const mspFor = (crop) => MSP[crop] || null;
/** MSP to plan a sowing decision with: the upcoming one if announced, else the latest. */
export const planningMsp = (crop) => (MSP[crop] ? MSP[crop].upcoming || MSP[crop].current : null);
