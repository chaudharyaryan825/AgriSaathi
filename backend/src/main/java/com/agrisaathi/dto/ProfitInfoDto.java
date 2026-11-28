package com.agrisaathi.dto;

/** e.g. {"label":"High Profit Potential","emoji":"💰💰💰","yieldQtl":36.0,...} */
public record ProfitInfoDto(
        String label,
        String emoji,
        Double yieldQtl,
        Double revenue,
        Double cost,
        Double profit,
        Double profitPerAcre
) {}
