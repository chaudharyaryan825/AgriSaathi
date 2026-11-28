import { useEffect, useState } from "react";
import { getMandiPrices } from "../api/services/mandiService";

// Module-level cache so switching tabs does not re-hit the market feed (10 minutes).
const TTL_MS = 10 * 60 * 1000;
const cache = new Map();

function keyFor(crop, loc) {
  return [crop, loc?.district, loc?.state, loc?.lat, loc?.lng].join("|");
}

async function nearestFor(crop, loc) {
  const key = keyFor(crop, loc);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const rows = await getMandiPrices(crop, loc?.district, loc?.state, loc?.lat, loc?.lng);
  const value = Array.isArray(rows) && rows.length ? rows[0] : null; // service returns nearest first
  cache.set(key, { at: Date.now(), value });
  return value;
}

/**
 * Nearest-market quote for each crop name: { [crop]: row | null }, where undefined means "still loading".
 * Requests run 3 at a time so the market feed is not hammered.
 */
export default function useNearestQuotes(cropNames, location) {
  const [quotes, setQuotes] = useState({});
  const listKey = (cropNames || []).join(",");
  const locKey = keyFor("", location);

  useEffect(() => {
    let active = true;
    setQuotes({});
    const queue = [...(cropNames || [])];
    async function worker() {
      while (queue.length && active) {
        const crop = queue.shift();
        try {
          const value = await nearestFor(crop, location);
          if (active) setQuotes((prev) => ({ ...prev, [crop]: value }));
        } catch {
          if (active) setQuotes((prev) => ({ ...prev, [crop]: null }));
        }
      }
    }
    Promise.all([worker(), worker(), worker()]);
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey, locKey]);

  return quotes;
}
