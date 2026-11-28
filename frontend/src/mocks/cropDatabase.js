// Static crop knowledge base — used by the client-side recommendation
// engine (src/lib/recommendationEngine.js) to score crops against a
// farmer's actual soil/water/location inputs instead of returning a
// single hardcoded "top crop".
//
// waterNeed: 1 (low) - 3 (high), used both for scoring and for the
// simple droplet display in the UI.

export const CROP_DATABASE = [
  {
    id: "wheat",
    name: "Wheat",
    emoji: "🌾",
    season: "Rabi (Oct-Mar)",
    durationDays: [120, 140],
    soilTypes: ["Loamy", "Alluvial", "Clayey"],
    waterNeed: 2,
    riskLevel: 1,
    baseYieldQtlPerAcre: 18,
    marketPriceQtl: 2150,
    costPerAcre: 21000,
    popularStates: ["Uttar Pradesh", "Punjab", "Haryana", "Madhya Pradesh"],
    advantages: [
      "Strong, stable government MSP support",
      "Well-established local market and storage",
      "Good fit for loamy and alluvial soils",
    ],
    risks: ["Needs timely irrigation at 2-3 key stages", "Price dips in bumper-harvest years"],
    varieties: [
      { name: "HD-3086", duration: "135-140 days", yield: "High", climate: "Irrigated, timely sown", resistance: "Rust resistant" },
      { name: "PBW-725", duration: "145-150 days", yield: "High", climate: "Irrigated, early sown", resistance: "Good disease tolerance" },
      { name: "DBW-187", duration: "120-125 days", yield: "Medium-High", climate: "Limited irrigation zones", resistance: "Drought tolerant" },
    ],
  },
  {
    id: "mustard",
    name: "Mustard",
    emoji: "🌼",
    season: "Rabi (Oct-Feb)",
    durationDays: [110, 130],
    soilTypes: ["Loamy", "Alluvial", "Sandy"],
    waterNeed: 1,
    riskLevel: 1,
    baseYieldQtlPerAcre: 8,
    marketPriceQtl: 5400,
    costPerAcre: 12000,
    popularStates: ["Uttar Pradesh", "Rajasthan", "Haryana", "Madhya Pradesh"],
    advantages: [
      "Needs far less water than wheat — good rain-fed option",
      "High per-quintal market price",
      "Lower input cost than most Rabi crops",
    ],
    risks: ["Sensitive to aphid attack in warm winters", "Price swings with edible-oil imports"],
    varieties: [
      { name: "Pusa Bold", duration: "130-135 days", yield: "High oil content", climate: "Wide adaptability", resistance: "Good" },
      { name: "RH-749", duration: "120-125 days", yield: "High", climate: "Irrigated + rain-fed", resistance: "Moderate aphid tolerance" },
    ],
  },
  {
    id: "gram",
    name: "Gram (Chana)",
    emoji: "🫘",
    season: "Rabi (Oct-Mar)",
    durationDays: [90, 110],
    soilTypes: ["Loamy", "Black soil", "Sandy"],
    waterNeed: 1,
    riskLevel: 2,
    baseYieldQtlPerAcre: 7,
    marketPriceQtl: 5100,
    costPerAcre: 10500,
    popularStates: ["Madhya Pradesh", "Uttar Pradesh", "Rajasthan", "Maharashtra"],
    advantages: [
      "Enriches soil nitrogen for the next crop",
      "Very low water requirement",
      "Good resale demand year-round",
    ],
    risks: ["Vulnerable to pod borer pest", "Yield sensitive to unseasonal rain at flowering"],
    varieties: [
      { name: "Pusa 372", duration: "100-110 days", yield: "Medium-High", climate: "Rain-fed friendly", resistance: "Wilt resistant" },
    ],
  },
  {
    id: "potato",
    name: "Potato",
    emoji: "🥔",
    season: "Rabi (Oct-Jan)",
    durationDays: [90, 110],
    soilTypes: ["Loamy", "Sandy", "Alluvial"],
    waterNeed: 3,
    riskLevel: 2,
    baseYieldQtlPerAcre: 90,
    marketPriceQtl: 1200,
    costPerAcre: 45000,
    popularStates: ["Uttar Pradesh", "West Bengal", "Bihar"],
    advantages: [
      "High revenue per acre due to bulk yield",
      "Short growing duration, quick turnaround",
      "Strong demand from cold storage & processing units",
    ],
    risks: ["High water and input cost", "Price crashes if regional oversupply"],
    varieties: [
      { name: "Kufri Jyoti", duration: "90-100 days", yield: "High", climate: "Irrigated plains", resistance: "Late blight tolerant" },
      { name: "Kufri Pukhraj", duration: "80-90 days", yield: "Very High", climate: "Irrigated plains", resistance: "Moderate" },
    ],
  },
  {
    id: "bajra",
    name: "Bajra (Pearl Millet)",
    emoji: "🌱",
    season: "Kharif (Jun-Sep)",
    durationDays: [75, 90],
    soilTypes: ["Sandy", "Red soil", "Loamy"],
    waterNeed: 1,
    riskLevel: 1,
    baseYieldQtlPerAcre: 10,
    marketPriceQtl: 2450,
    costPerAcre: 8000,
    popularStates: ["Rajasthan", "Uttar Pradesh", "Haryana", "Gujarat"],
    advantages: [
      "Extremely drought-tolerant — thrives on rainfall alone",
      "Very low input cost",
      "Good option when irrigation is unreliable",
    ],
    risks: ["Lower revenue ceiling than irrigated cash crops", "Local market prices can be thin"],
    varieties: [
      { name: "HHB-67", duration: "75-80 days", yield: "Medium", climate: "Arid, rain-fed", resistance: "Downy mildew resistant" },
    ],
  },
  {
    id: "sugarcane",
    name: "Sugarcane",
    emoji: "🎋",
    season: "Year-round (12-14 mo)",
    durationDays: [330, 420],
    soilTypes: ["Loamy", "Clayey", "Alluvial"],
    waterNeed: 3,
    riskLevel: 2,
    baseYieldQtlPerAcre: 320,
    marketPriceQtl: 350,
    costPerAcre: 55000,
    popularStates: ["Uttar Pradesh", "Maharashtra", "Karnataka"],
    advantages: [
      "High total revenue per acre over the cycle",
      "Assured mill procurement in sugarcane belts",
      "Ratoon crop reduces replanting cost next cycle",
    ],
    risks: ["Very high water need", "Long cycle ties up land for over a year", "Payment delays from mills are common"],
    varieties: [
      { name: "Co-0238", duration: "12-13 months", yield: "High sugar recovery", climate: "Irrigated plains", resistance: "Red rot susceptible in some belts" },
    ],
  },
];

export const SOIL_TYPES = [
  "Alluvial", "Black soil", "Red soil", "Loamy", "Sandy", "Clayey", "Laterite", "Other", "I don't know",
];

export const WATER_LEVELS = [
  { value: "excellent", label: "Excellent — reliable irrigation all season", score: 3 },
  { value: "good", label: "Good — irrigation available when needed", score: 2.5 },
  { value: "moderate", label: "Moderate — limited irrigation", score: 2 },
  { value: "low", label: "Low — mostly rain-dependent", score: 1.3 },
  { value: "rainfed", label: "Rain-fed only", score: 1 },
];

export const IRRIGATION_SOURCES = [
  "Borewell", "Canal", "River", "Pond", "Drip irrigation", "Sprinkler", "Rainfall", "Other",
];

export const LAND_UNITS = ["acre", "hectare", "bigha"];

// Rough conversion to acres for internal calculations.
export const toAcres = (value, unit) => {
  const v = parseFloat(value) || 0;
  if (unit === "hectare") return v * 2.471;
  if (unit === "bigha") return v * 0.396; // approx (north-Indian bigha)
  return v;
};
