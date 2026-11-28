package com.agrisaathi.util;

import java.util.List;

/**
 * Static crop knowledge base — Java port of mocks/cropDatabase.js.
 * Deliberately in-memory (not a DB table): this is small, rarely-changing
 * reference data, not per-user data, matching how the frontend itself
 * treats it. Keeping the exact same numbers as the frontend mock means
 * demos look identical whether VITE_USE_MOCKS is true or false.
 */
public final class CropCatalog {

    private CropCatalog() {}

    public record Variety(String name, String duration, String yield, String climate, String resistance) {}

    public record CropDefinition(
            String id,
            String name,
            String emoji,
            String season,
            int durationMin,
            int durationMax,
            List<String> soilTypes,
            int waterNeed,
            int riskLevel,
            double baseYieldQtlPerAcre,
            double marketPriceQtl,
            double costPerAcre,
            List<String> popularStates,
            List<String> advantages,
            List<String> risks,
            List<Variety> varieties
    ) {}

    public static final List<CropDefinition> CROPS = List.of(
        new CropDefinition(
            "wheat", "Wheat", "\uD83C\uDF3E", "Rabi (Oct-Mar)", 120, 140,
            List.of("Loamy", "Alluvial", "Clayey"), 2, 1,
            18, 2150, 21000,
            List.of("Uttar Pradesh", "Punjab", "Haryana", "Madhya Pradesh"),
            List.of("Strong, stable government MSP support",
                    "Well-established local market and storage",
                    "Good fit for loamy and alluvial soils"),
            List.of("Needs timely irrigation at 2-3 key stages", "Price dips in bumper-harvest years"),
            List.of(
                new Variety("HD-3086", "135-140 days", "High", "Irrigated, timely sown", "Rust resistant"),
                new Variety("PBW-725", "145-150 days", "High", "Irrigated, early sown", "Good disease tolerance"),
                new Variety("DBW-187", "120-125 days", "Medium-High", "Limited irrigation zones", "Drought tolerant")
            )
        ),
        new CropDefinition(
            "mustard", "Mustard", "\uD83C\uDF3C", "Rabi (Oct-Feb)", 110, 130,
            List.of("Loamy", "Alluvial", "Sandy"), 1, 1,
            8, 5400, 12000,
            List.of("Uttar Pradesh", "Rajasthan", "Haryana", "Madhya Pradesh"),
            List.of("Needs far less water than wheat — good rain-fed option",
                    "High per-quintal market price",
                    "Lower input cost than most Rabi crops"),
            List.of("Sensitive to aphid attack in warm winters", "Price swings with edible-oil imports"),
            List.of(
                new Variety("Pusa Bold", "130-135 days", "High oil content", "Wide adaptability", "Good"),
                new Variety("RH-749", "120-125 days", "High", "Irrigated + rain-fed", "Moderate aphid tolerance")
            )
        ),
        new CropDefinition(
            "gram", "Gram (Chana)", "\uD83E\uDED8", "Rabi (Oct-Mar)", 90, 110,
            List.of("Loamy", "Black soil", "Sandy"), 1, 2,
            7, 5100, 10500,
            List.of("Madhya Pradesh", "Uttar Pradesh", "Rajasthan", "Maharashtra"),
            List.of("Enriches soil nitrogen for the next crop",
                    "Very low water requirement",
                    "Good resale demand year-round"),
            List.of("Vulnerable to pod borer pest", "Yield sensitive to unseasonal rain at flowering"),
            List.of(new Variety("Pusa 372", "100-110 days", "Medium-High", "Rain-fed friendly", "Wilt resistant"))
        ),
        new CropDefinition(
            "potato", "Potato", "\uD83E\uDD54", "Rabi (Oct-Jan)", 90, 110,
            List.of("Loamy", "Sandy", "Alluvial"), 3, 2,
            90, 1200, 45000,
            List.of("Uttar Pradesh", "West Bengal", "Bihar"),
            List.of("High revenue per acre due to bulk yield",
                    "Short growing duration, quick turnaround",
                    "Strong demand from cold storage & processing units"),
            List.of("High water and input cost", "Price crashes if regional oversupply"),
            List.of(
                new Variety("Kufri Jyoti", "90-100 days", "High", "Irrigated plains", "Late blight tolerant"),
                new Variety("Kufri Pukhraj", "80-90 days", "Very High", "Irrigated plains", "Moderate")
            )
        ),
        new CropDefinition(
            "bajra", "Bajra (Pearl Millet)", "\uD83C\uDF31", "Kharif (Jun-Sep)", 75, 90,
            List.of("Sandy", "Red soil", "Loamy"), 1, 1,
            10, 2450, 8000,
            List.of("Rajasthan", "Uttar Pradesh", "Haryana", "Gujarat"),
            List.of("Extremely drought-tolerant — thrives on rainfall alone",
                    "Very low input cost",
                    "Good option when irrigation is unreliable"),
            List.of("Lower revenue ceiling than irrigated cash crops", "Local market prices can be thin"),
            List.of(new Variety("HHB-67", "75-80 days", "Medium", "Arid, rain-fed", "Downy mildew resistant"))
        ),
        new CropDefinition(
            "sugarcane", "Sugarcane", "\uD83C\uDF8B", "Year-round (12-14 mo)", 330, 420,
            List.of("Loamy", "Clayey", "Alluvial"), 3, 2,
            320, 350, 55000,
            List.of("Uttar Pradesh", "Maharashtra", "Karnataka"),
            List.of("High total revenue per acre over the cycle",
                    "Assured mill procurement in sugarcane belts",
                    "Ratoon crop reduces replanting cost next cycle"),
            List.of("Very high water need", "Long cycle ties up land for over a year", "Payment delays from mills are common"),
            List.of(new Variety("Co-0238", "12-13 months", "High sugar recovery", "Irrigated plains", "Red rot susceptible in some belts"))
        ),
        new CropDefinition(
            "rice", "Rice (Paddy)", "\uD83C\uDF3E", "Kharif (Jun-Oct)", 120, 150,
            List.of("Clayey", "Alluvial", "Loamy"), 3, 2, 22, 2300, 28000,
            List.of("Uttar Pradesh", "Punjab", "Haryana", "Uttarakhand"),
            List.of("Established procurement and milling network in northern rice belts", "Suitable varieties are available for irrigated plains"),
            List.of("High water requirement", "Avoid waterlogging and harvest-time rain where possible"),
            List.of(new Variety("Pusa Basmati 1121", "140-145 days", "High value", "Irrigated", "Use region-recommended seed"))
        ),
        new CropDefinition(
            "maize", "Maize", "\uD83C\uDF3D", "Kharif / Rabi", 90, 110,
            List.of("Loamy", "Alluvial", "Sandy"), 2, 1, 18, 2200, 15000,
            List.of("Uttar Pradesh", "Rajasthan", "Haryana", "Punjab", "Himachal Pradesh"),
            List.of("Multiple seasonal windows in suitable districts", "Demand from feed and food processors"),
            List.of("Needs timely weed control", "Water stress near flowering can reduce yield"),
            List.of(new Variety("HQPM-1", "95-100 days", "Medium-high", "Kharif", "Follow local seed advisories"))
        ),
        new CropDefinition(
            "lentil", "Lentil (Masoor)", "\uD83E\uDED8", "Rabi (Oct-Mar)", 100, 120,
            List.of("Loamy", "Alluvial", "Sandy"), 1, 1, 5, 6200, 9000,
            List.of("Uttar Pradesh", "Rajasthan", "Uttarakhand"),
            List.of("Low irrigation requirement", "Useful pulse in cereal-based rotations"),
            List.of("Sensitive to excess moisture", "Wilt and rust require monitoring"),
            List.of(new Variety("PL-8", "110-115 days", "Medium", "Rain-fed to limited irrigation", "Use certified local seed"))
        ),
        new CropDefinition(
            "pea", "Field Pea", "\uD83E\uDED8", "Rabi (Oct-Feb)", 90, 110,
            List.of("Loamy", "Alluvial", "Clayey"), 2, 2, 7, 3800, 11000,
            List.of("Uttar Pradesh", "Punjab", "Haryana", "Himachal Pradesh"),
            List.of("Pulse option for cooler Rabi conditions", "Can fit rotations with cereals"),
            List.of("Lodging and fungal disease in humid conditions", "Market price varies by quality and grade"),
            List.of(new Variety("IPFD 10-12", "100-110 days", "Medium", "Cool Rabi season", "Check district recommendation"))
        ),
        new CropDefinition(
            "onion", "Onion", "\uD83E\uDDC5", "Rabi / Kharif", 110, 140,
            List.of("Loamy", "Alluvial", "Sandy"), 2, 3, 90, 1600, 52000,
            List.of("Rajasthan", "Uttar Pradesh", "Haryana"),
            List.of("Strong household and wholesale demand", "Can be stored with suitable curing and ventilation"),
            List.of("Price volatility can be severe", "Needs careful irrigation, curing and storage"),
            List.of(new Variety("Agrifound Light Red", "120-130 days", "High", "Rabi", "Follow state horticulture guidance"))
        ),
        new CropDefinition(
            "tomato", "Tomato", "\uD83C\uDF45", "Rabi / Zaid", 90, 120,
            List.of("Loamy", "Sandy", "Alluvial"), 3, 3, 100, 900, 65000,
            List.of("Uttar Pradesh", "Haryana", "Rajasthan", "Punjab"),
            List.of("Multiple harvest pickings", "Potential for nearby fresh markets"),
            List.of("Highly perishable and price-sensitive", "Requires pest, disease and irrigation management"),
            List.of(new Variety("Pusa Rohini", "90-100 days", "High", "Plains", "Use locally recommended hybrid or variety"))
        )
    );

    /** value -> score, ported from WATER_LEVELS in cropDatabase.js. */
    public static double waterScoreFor(String levelValue) {
        if (levelValue == null) return 2;
        return switch (levelValue) {
            case "excellent" -> 3;
            case "good" -> 2.5;
            case "moderate" -> 2;
            case "low" -> 1.3;
            case "rainfed" -> 1;
            default -> 2;
        };
    }

    public static final List<String> RANK_TAGS = List.of(
            "Best Overall", "Very Good Choice", "Good Alternative", "Alternative", "Alternative"
    );
}
