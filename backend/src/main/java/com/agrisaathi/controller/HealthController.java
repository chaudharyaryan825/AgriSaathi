package com.agrisaathi.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/** GET /api/health -> quick liveness check, no DB dependency. */
@RestController
public class HealthController {

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "agrisaathi-backend",
                "timestamp", Instant.now().toString()
        );
    }
}
