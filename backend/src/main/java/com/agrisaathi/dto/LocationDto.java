package com.agrisaathi.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Sizes match the land_profiles columns, so an over-long value is a clear 400 instead of a database error. */
public record LocationDto(
        @NotBlank(message = "state is required") @Size(max = 80) String state,
        @NotBlank(message = "district is required") @Size(max = 80) String district,
        @Size(max = 120) String city,
        @DecimalMin("-90") @DecimalMax("90") Double lat,
        @DecimalMin("-180") @DecimalMax("180") Double lng
) {}
