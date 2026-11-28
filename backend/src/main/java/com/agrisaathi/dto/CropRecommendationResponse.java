package com.agrisaathi.dto;

import java.util.List;

public record CropRecommendationResponse(
        String id,
        String name,
        String emoji,
        String season,
        List<Integer> durationDays,
        Integer rank,
        String badge,
        LabelDto matchLabel,
        WaterLabelDto waterLabel,
        RiskLabelDto riskLabelInfo,
        ProfitInfoDto profitInfo,
        String why,
        Boolean isPopularInRegion,
        List<String> advantages,
        List<String> risks,
        List<VarietyDto> varieties
) {}
