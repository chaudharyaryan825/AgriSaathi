// Which of the app's crop names a market commodity name belongs to (AGMARKNET spells commodities its own way).
const COMMODITY_TO_CROP = [
  [/^wheat/i, "Wheat"], [/mustard|rapeseed/i, "Mustard"], [/bengal gram|^gram/i, "Gram (Chana)"], [/^potato/i, "Potato"],
  [/^onion/i, "Onion"], [/^tomato/i, "Tomato"], [/^maize/i, "Maize"], [/paddy|^rice/i, "Rice (Paddy)"],
  [/bajra/i, "Bajra (Pearl Millet)"], [/lentil|masur/i, "Lentil (Masoor)"], [/^peas/i, "Field Pea"], [/^sugarcane/i, "Sugarcane"],
];

export const cropOfCommodity = (commodity) => COMMODITY_TO_CROP.find(([re]) => re.test(commodity || ""))?.[1] || null;

/**
 * Prices for `crop` taken from the area's market list (all of one district's commodities), shaped like /mandi/prices rows.
 * Only used when the list is today's data for the farmer's own district (not a neighbour, not saved history).
 */
export function boardRowsForCrop(board, crop) {
  if (!board || board.stale || !board.exact || !Array.isArray(board.markets)) return [];
  const rows = [];
  board.markets.forEach((m) => {
    const hits = (m.items || []).filter((i) => cropOfCommodity(i.commodity) === crop && i.modalPrice > 0);
    if (!hits.length) return;
    const avg = (k) => hits.reduce((n, i) => n + (i[k] || 0), 0) / hits.length;
    rows.push({
      mandiName: m.name, district: board.district, distanceKm: null,
      priceQtl: Math.round(avg("modalPrice")), minPriceQtl: Math.round(avg("minPrice")), maxPriceQtl: Math.round(avg("maxPrice")),
      arrivalDate: m.arrivalDate, source: "AGMARKNET / data.gov.in", daysOld: null,
    });
  });
  return rows;
}

/** Adds the area-list rows that the per-crop query missed (same market name = already there). */
export function mergeBoardRows(prices, board, crop) {
  const extra = boardRowsForCrop(board, crop).filter((r) => !prices.some((p) => p.mandiName === r.mandiName && !(p.daysOld > 0)));
  return extra.length ? [...extra, ...prices] : prices;
}
