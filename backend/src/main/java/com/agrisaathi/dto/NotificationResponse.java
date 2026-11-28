package com.agrisaathi.dto;

import java.time.Instant;

public record NotificationResponse(
        String id,
        String type,
        String message,
        Instant createdAt,
        Boolean read
) {}
