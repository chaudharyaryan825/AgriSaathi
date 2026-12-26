/**
 * Villages missing from the Open-Meteo place database, checked before its results.
 * To add another: copy a line and fill in its real coordinates. `district` must be spelled as in locations.js.
 */
export const EXTRA_PLACES = [
  // Open-Meteo only knows a different Duhai, in Barabanki district.
  { name: "Duhai", aliases: ["दुहाई"], state: "Uttar Pradesh", district: "Ghaziabad", tehsil: "Ghaziabad", lat: 28.7192, lng: 77.4731 },
  // Known locally as Nehra; Open-Meteo lists it only under its census name, Lehara.
  { name: "Lehara (Nehra)", aliases: ["Lehara", "Nehra", "Nehara", "लेहरा", "नेहरा"], state: "Bihar", district: "Darbhanga", tehsil: "Manigachhi", lat: 26.1515, lng: 86.1034 },
];

/** Extra places whose name starts with the typed text; pass a state to limit the search to it. */
export function findExtraPlaces(query, state) {
  const q = (query || "").trim().toLowerCase();
  if (q.length < 2) return [];
  return EXTRA_PLACES.filter((p) => (!state || p.state === state)
    && [p.name, ...(p.aliases || [])].some((n) => n.toLowerCase().startsWith(q)));
}
