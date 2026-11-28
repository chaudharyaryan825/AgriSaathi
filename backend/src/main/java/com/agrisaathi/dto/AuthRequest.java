package com.agrisaathi.dto;

import jakarta.validation.constraints.NotBlank;

public record AuthRequest(
        @NotBlank String phone,
        @NotBlank String password
) {}
