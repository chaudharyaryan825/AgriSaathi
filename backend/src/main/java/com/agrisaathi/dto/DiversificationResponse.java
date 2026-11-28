package com.agrisaathi.dto;

import java.util.List;

/** First six fields match mocks/diversification.js (the frontend looks the icon up by key and falls back
 * to estLongTerm when estMonthlyIncome is null). The rest are additive and personalised per farmer.
 * All money figures are indicative planning estimates, not guarantees. */
public record DiversificationResponse(
        String id,
        String type,
        Double estMonthlyIncome,
        String estLongTerm,
        String icon,
        String notes,
        Double estMonthlyIncomeMin,
        Double estMonthlyIncomeMax,
        String unitsLabel,
        Double capitalRequired,
        Integer paybackMonths,
        Integer fitScore,
        String fitLabel,
        List<String> reasons,
        String startAdvice
) {}
