package com.agrisaathi.dto;

import java.util.List;

/**
 * "What is trading in my district today": every commodity AGMARKNET reported for the farmer's district.
 * If the district reported nothing, the nearest districts that did are used and {@code exact} is false.
 * {@code checked} lists the districts that were looked at, so the UI can explain an empty result honestly.
 */
public record MarketBoardResponse(
        String requestedDistrict,
        String district,
        Double distanceKm,
        boolean exact,
        boolean stale,
        String asOf,
        String source,
        String note,
        List<String> checked,
        List<Market> markets
) {
    public record Market(String name, String arrivalDate, List<Item> items) {}

    public record Item(String commodity, String variety, Double minPrice, Double maxPrice, Double modalPrice) {}
}
