package com.agrisaathi.dto;

/** profile is null until the farmer completes onboarding (matches
 * UserContext.jsx's `if (result.profile) {...} else {...}` branch). */
public record AuthResponse(
        String token,
        String phone,
        String name,
        UserResponse profile
) {}
