package com.agrisaathi.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMax;

import java.util.List;

/** Body of POST /api/users (onboarding submit / profile edit).
 * Field names match exactly what Onboarding.jsx's saveProfile() sends. */
public record UserRequest(
        @NotBlank(message = "name is required") @Size(max = 120) String name,
        @Valid @NotNull(message = "location is required") LocationDto location,
        @NotNull @PositiveOrZero @DecimalMax(value = "10000", message = "landAcres looks too large") Double landAcres,
        String landAreaRaw,
        String landUnit,
        String soilType,
        String waterLevel,
        String irrigationSource,
        List<String> pastCrops,
        String language,
        String incomeBand
) {}
