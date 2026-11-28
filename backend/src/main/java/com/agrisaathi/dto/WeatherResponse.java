package com.agrisaathi.dto;

import java.util.List;

public record WeatherResponse(
        String location, Double tempC, String condition, SowingWindow sowingWindow,
        Double feelsLikeC, Integer humidityPct, Double windKph, Double precipitationMm,
        Integer precipitationProbabilityPct, String observedAt, List<DailyForecast> forecast
) {
    public record SowingWindow(boolean active, String message) {}
    public record DailyForecast(String date, Double minC, Double maxC, Double precipitationMm, Integer precipitationProbabilityPct, Integer weatherCode) {}
}
