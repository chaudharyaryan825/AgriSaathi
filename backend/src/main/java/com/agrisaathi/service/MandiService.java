package com.agrisaathi.service;

import com.agrisaathi.dto.MandiPriceResponse;

import java.util.List;

public interface MandiService {
    /**
     * Nearest-first list of mandis for the crop. lat/lng (the farmer's saved coordinates) are optional;
     * when absent the district/state is geocoded. Empty list (not fabricated data) if nothing is known.
     */
    List<MandiPriceResponse> getPrices(String crop, String district, String state, Double lat, Double lng);

    default List<MandiPriceResponse> getPrices(String crop, String district, String state) {
        return getPrices(crop, district, state, null, null);
    }

    /** Everything reported for the farmer's district today (or the nearest reporting districts). */
    com.agrisaathi.dto.MarketBoardResponse getBoard(String district, String state, Double lat, Double lng);

    /** Day-by-day prices for a crop in a district from the app's own saved snapshots. */
    com.agrisaathi.dto.PriceHistoryResponse getHistory(String crop, String district, String state, Integer days);

    /** Average of today's market prices for the crop across the whole state (fallback when the area has none). */
    com.agrisaathi.dto.StateAverageResponse getStateAverage(String crop, String state);

    /** Fetches every price the feed has for the state and saves the ones not saved yet. @return rows saved */
    int captureSnapshot(String state);

    /** @param phone the logged-in user (JWT subject) */
    void subscribeAlert(String phone, String crop, Integer thresholdPct);
}
