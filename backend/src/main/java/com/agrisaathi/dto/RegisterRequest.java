package com.agrisaathi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 120, message = "name must be at most 120 characters") String name,
        @NotBlank @Pattern(regexp = "^[6-9]\\d{9}$", message = "enter a 10-digit Indian mobile number") String phone,
        // BCrypt only uses the first 72 bytes of a password.
        @NotBlank @Size(min = 8, max = 72, message = "password must be 8 to 72 characters") String password
) {}
