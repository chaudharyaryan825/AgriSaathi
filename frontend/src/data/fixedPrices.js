// Crops that farmers do NOT sell at a mandi: the buyer pays a price fixed by the government.
// Sugarcane goes straight to sugar mills, so AGMARKNET has no daily mandi quote for it.
//  - FRP (Fair and Remunerative Price): set by the Union Cabinet (CCEA), the legal minimum
//    a mill must pay anywhere in India.
//  - SAP (State Advised Price): some states (UP, Punjab, Haryana, Uttarakhand...) set a
//    higher price that mills in that state must pay instead.
// UPDATE THIS FILE each season: FRP is usually announced Feb-May, UP SAP Oct-Dec.
export const FIXED_PRICES_VERIFIED_ON = "17 Dec 2026";

export const FIXED_PRICES = {
  Sugarcane: {
    buyer: "Sugar mill",
    season: "2026-27 (Oct 2026 – Sep 2027)",
    national: {
      name: "FRP",
      value: 365,
      note: "Fair and Remunerative Price set by the Centre for 10.25% sugar recovery. ₹3.56/qtl is added for every 0.1% above that, and mills with recovery below 9.5% pay at least ₹338.30/qtl.",
      source: "https://www.chinimandi.com/2026-27-ss-ccea-approves-sugarcane-frp-at-rs-365-qtl-for-farmers/",
    },
    states: {
      "Uttar Pradesh": {
        name: "SAP",
        headline: 430, // general (normal) variety, what most farmers get
        rates: [
          { label: "Early variety", value: 450 },
          { label: "General variety", value: 430 },
          { label: "Rejected variety", value: 380 },
        ],
        note: "State Advised Price set by Uttar Pradesh for the 2026-27 crushing season. It is higher than the FRP, so mills in UP must pay it.",
        source: "https://www.chinimandi.com/up-fixes-cane-sap-at-rs-450-per-quintal-for-early-varieties-for-2026-27-season/",
      },
    },
  },
};

/**
 * The price a farmer in `state` gets for `crop`, if it is a fixed-price crop.
 * Returns null for normal mandi crops.
 * { value, short: "UP SAP, general variety" | "FRP", isState, info, national, stateInfo }
 */
export function fixedPriceFor(crop, state) {
  const info = FIXED_PRICES[crop];
  if (!info) return null;
  const stateInfo = state ? info.states[state] : null;
  if (stateInfo) {
    return { value: stateInfo.headline, short: `${stateInfo.name}, general variety`, isState: true, info, national: info.national, stateInfo };
  }
  return { value: info.national.value, short: info.national.name, isState: false, info, national: info.national, stateInfo: null };
}
