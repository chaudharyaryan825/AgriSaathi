package com.agrisaathi.util;

import com.agrisaathi.dto.LabelDto;
import com.agrisaathi.dto.RiskLabelDto;
import com.agrisaathi.dto.WaterLabelDto;

import java.time.Month;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Java recommendation scorer using soil, water, region, seasonal window and
 * indicative economics. Kept as a pure
 * static utility (no Spring wiring) so it's trivially unit-testable.
 */
public final class RecommendationEngine {

    private RecommendationEngine() {}

    public record Economics(double yieldQtl, double revenue, double cost, double profit, double profitPerAcre) {}

    public record Scored(
            CropCatalog.CropDefinition crop,
            double score,
            Economics econ,
            String why,
            boolean isPopularInRegion
    ) {}

    public static double soilFit(CropCatalog.CropDefinition crop, String userSoil) {
        if (userSoil == null || userSoil.isBlank() || userSoil.equals("I don't know") || userSoil.equals("Other")) {
            return 0.6;
        }
        return crop.soilTypes().contains(userSoil) ? 1 : 0.35;
    }

    public static double waterFit(CropCatalog.CropDefinition crop, double userWaterScore) {
        double diff = userWaterScore - crop.waterNeed();
        if (diff >= 0) return Math.max(0.7, 1 - diff * 0.08);
        return Math.max(0.15, 1 + diff * 0.35);
    }

    public static double regionFit(CropCatalog.CropDefinition crop, String userState) {
        if (userState == null || userState.isBlank()) return 0.5;
        return crop.popularStates().contains(userState) ? 1 : 0.4;
    }

    /** A simple planting-window fit; local agricultural calendars still take precedence. */
    public static double seasonFit(CropCatalog.CropDefinition crop, Month month) {
        int m = month.getValue();
        String season = crop.season().toLowerCase();
        String current = (m >= 10 || m <= 2) ? "rabi" : (m >= 6 && m <= 9) ? "kharif" : "zaid";
        if (season.contains("year-round")) return 0.8;
        if (season.contains(current)) return 1.0;
        return 0.25;
    }

    public static Economics computeEconomics(CropCatalog.CropDefinition crop, double landAcres) {
        double yieldQtl = crop.baseYieldQtlPerAcre() * landAcres;
        double revenue = yieldQtl * crop.marketPriceQtl();
        double cost = crop.costPerAcre() * landAcres;
        double profit = revenue - cost;
        double profitPerAcre = profit / (landAcres == 0 ? 1 : landAcres);
        return new Economics(yieldQtl, revenue, cost, profit, profitPerAcre);
    }

    public static LabelDto profitLabel(double profitPerAcre) {
        if (profitPerAcre >= 30000) return new LabelDto("High Profit Potential", "\uD83D\uDCB0\uD83D\uDCB0\uD83D\uDCB0");
        if (profitPerAcre >= 15000) return new LabelDto("Medium Profit Potential", "\uD83D\uDCB0\uD83D\uDCB0");
        return new LabelDto("Lower Profit Potential", "\uD83D\uDCB0");
    }

    public static LabelDto matchLabel(double score) {
        if (score >= 0.85) return new LabelDto("Excellent Match", "\u2B50");
        if (score >= 0.68) return new LabelDto("Very Good Match", "\u2B50");
        if (score >= 0.5) return new LabelDto("Good Match", "\uD83D\uDC4D");
        if (score >= 0.35) return new LabelDto("Moderate Match", "\u26A0\uFE0F");
        return new LabelDto("Poor Match", "\u274C");
    }

    public static WaterLabelDto waterLabel(int need) {
        if (need >= 3) return new WaterLabelDto("High", "\uD83D\uDCA7\uD83D\uDCA7\uD83D\uDCA7");
        if (need == 2) return new WaterLabelDto("Medium", "\uD83D\uDCA7\uD83D\uDCA7");
        return new WaterLabelDto("Low", "\uD83D\uDCA7");
    }

    public static RiskLabelDto riskLabel(int level) {
        if (level >= 3) return new RiskLabelDto("Higher Risk", "\uD83D\uDD34");
        if (level == 2) return new RiskLabelDto("Moderate Risk", "\uD83D\uDFE1");
        return new RiskLabelDto("Low Risk", "\uD83D\uDFE2");
    }

    public static String buildWhy(CropCatalog.CropDefinition crop, String userState, double sFit, double wFit, double rFit) {
        List<String> parts = new ArrayList<>();
        parts.add(sFit >= 0.85
                ? "your soil is a strong match for " + crop.name().toLowerCase()
                : sFit >= 0.5
                ? "your soil works reasonably well for " + crop.name().toLowerCase()
                : "it can still grow in your soil, though it isn't the ideal type");
        parts.add(wFit >= 0.85
                ? "your water availability comfortably covers its needs"
                : wFit >= 0.5
                ? "your water supply should be enough with careful scheduling"
                : "it may be stretched by your current water availability");
        if (rFit >= 0.9) {
            String area = (userState != null && !userState.isBlank()) ? userState : "your area";
            parts.add("it's widely grown and well understood in " + area);
        }
        String sentence = String.join(", and ", parts);
        return Character.toUpperCase(sentence.charAt(0)) + sentence.substring(1) + ".";
    }

    /** Scores + sorts all catalog crops (highest score first) — caller
     * truncates to top N and assigns rank/badge. */
    public static List<Scored> rankAll(String soilType, String waterLevel, String state, double landAcres) {
        double userWaterScore = waterScoreForOrDefault(waterLevel);

        List<Scored> scored = new ArrayList<>();
        for (CropCatalog.CropDefinition crop : CropCatalog.CROPS) {
            double sFit = soilFit(crop, soilType);
            double wFit = waterFit(crop, userWaterScore);
            double rFit = regionFit(crop, state);
            double seasonFit = seasonFit(crop, LocalDate.now().getMonth());
            Economics econ = computeEconomics(crop, landAcres <= 0 ? 1 : landAcres);
            double profitFit = Math.min(1, Math.max(0.1, econ.profitPerAcre() / 60000));

            double score = sFit * 0.28 + wFit * 0.25 + rFit * 0.12 + profitFit * 0.20 + seasonFit * 0.15;
            String why = buildWhy(crop, state, sFit, wFit, rFit) + (seasonFit >= 0.9 ? " Its listed season aligns with the current " + currentSeasonName() + " window." : " Check the district crop calendar before sowing outside its listed season.");
            boolean isPopular = state != null && crop.popularStates().contains(state);

            scored.add(new Scored(crop, score, econ, why, isPopular));
        }
        scored.sort((a, b) -> Double.compare(b.score(), a.score()));
        return scored;
    }

    private static String currentSeasonName() {
        int m = LocalDate.now().getMonthValue();
        return (m >= 10 || m <= 2) ? "Rabi" : (m >= 6 && m <= 9) ? "Kharif" : "Zaid";
    }

    private static double waterScoreForOrDefault(String levelValue) {
        return CropCatalog.waterScoreFor(levelValue);
    }
}
