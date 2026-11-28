package com.agrisaathi.dto;

import java.time.Instant;
import java.util.List;

/** Flattened user + land-profile view — the frontend treats these as one
 * object (see mocks/user.js), so the response merges both entities. */
public record UserResponse(
        String id,
        String name,
        String phone,
        String language,
        String incomeBand,
        String landId,
        LocationDto location,
        Double landAcres,
        String landAreaRaw,
        String landUnit,
        String soilType,
        String waterLevel,
        String irrigationSource,
        List<String> pastCrops,
        Instant createdAt
) {}
