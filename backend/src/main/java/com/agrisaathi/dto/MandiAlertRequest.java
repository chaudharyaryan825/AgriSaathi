package com.agrisaathi.dto;

import jakarta.validation.constraints.NotBlank;

public record MandiAlertRequest(String userId, @NotBlank String crop, Integer thresholdPct) {}
