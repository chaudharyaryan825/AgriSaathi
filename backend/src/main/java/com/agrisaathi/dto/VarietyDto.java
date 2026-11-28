package com.agrisaathi.dto;

/** Embedded per-crop variety info — powers SeedAdvisor.jsx directly via
 * crop.varieties, independent of the separate seeds DB table/endpoint. */
public record VarietyDto(
        String name,
        String duration,
        String yield,
        String climate,
        String resistance
) {}
