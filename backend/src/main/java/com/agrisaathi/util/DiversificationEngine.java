package com.agrisaathi.util;

import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;

/**
 * Scores alternative-income options against a farmer's own situation (land, income band,
 * water, soil, state/district, and the current month).
 *
 * IMPORTANT: the per-unit capital and income figures in CATALOG are conservative rule-of-thumb
 * planning assumptions, not sourced statistics. The API labels them "indicative"; replace them with
 * figures from your district KVK / NABARD model project reports before presenting them as facts.
 * Pure Java (no Spring) so it can be unit-tested directly.
 */
public final class DiversificationEngine {

    private DiversificationEngine() {}

    public enum Water { LOW, MEDIUM, HIGH }

    public record Template(
            String id, String type, String icon, String unitLabel,
            double capitalPerUnit,      // Rs for one unit
            double monthlyPerUnit,      // net Rs/month for one unit once running (0 = long-term asset)
            double acresPerUnit,        // land one unit occupies (0 = negligible)
            double minAcres,            // below this the option is impractical
            int maxUnits,
            Water water,
            boolean quickReturns,
            Integer paybackOverrideMonths,
            Set<String> strongStates,
            Set<String> strongDistricts,
            Set<Integer> bestStartMonths, // empty = any month
            String notes,
            String longTermPerUnit        // only for monthlyPerUnit == 0
    ) {}

    public record Profile(Double landAcres, String incomeBand, String waterLevel, String irrigationSource,
                          String state, String district, String soilType, LocalDate today) {}

    public record Result(
            Template template, int units, double capital, Double monthlyMin, Double monthlyCentral, Double monthlyMax,
            int paybackMonths, int score, String fitLabel, List<String> reasons, String startAdvice
    ) {}

    private static final Set<String> NORTH = Set.of("uttar pradesh", "punjab", "haryana", "rajasthan", "madhya pradesh");

    static final List<Template> CATALOG = List.of(
            new Template("div_dairy", "Dairy (milch animals)", "milk", "milch animal",
                    70_000, 6_000, 0.4, 0.5, 6, Water.MEDIUM, false, null,
                    NORTH, Set.of(), Set.of(),
                    "Needs green-fodder land alongside the animals; steady monthly cash from milk.", null),
            new Template("div_goat", "Goat rearing (breeding unit)", "goat", "5-doe + 1-buck unit",
                    60_000, 4_000, 0.1, 0.2, 4, Water.LOW, false, null,
                    Set.of("rajasthan", "uttar pradesh", "madhya pradesh"), Set.of(), Set.of(),
                    "Hardy, low water use; income comes mainly from selling kids.", null),
            new Template("div_poultry", "Poultry (200-bird desi/backyard unit)", "egg", "200-bird unit",
                    40_000, 3_500, 0.02, 0.0, 5, Water.LOW, true, null,
                    Set.of(), Set.of(), Set.of(),
                    "Low space and low capital; first returns within a few months.", null),
            new Template("div_bee", "Beekeeping", "flower", "10-colony apiary",
                    50_000, 4_000, 0.0, 0.0, 5, Water.LOW, false, null,
                    Set.of("uttar pradesh", "rajasthan", "punjab", "haryana"), Set.of(), Set.of(10, 11, 2),
                    "No land needed; also lifts yield of nearby mustard and vegetable crops.", null),
            new Template("div_mushroom", "Oyster mushroom shed", "mushroom", "200-bag shed",
                    35_000, 5_000, 0.0, 0.0, 4, Water.LOW, true, null,
                    Set.of(), Set.of(), Set.of(10, 11, 12, 1, 2, 3),
                    "Grows indoors on straw; best in the cool months, fast cycles of ~6 weeks.", null),
            new Template("div_vermi", "Vermicompost unit", "sprout", "10-bed unit",
                    40_000, 4_500, 0.03, 0.0, 4, Water.MEDIUM, false, null,
                    Set.of(), Set.of(), Set.of(),
                    "Uses crop residue and dung; saves your own fertiliser cost and sells the surplus.", null),
            new Template("div_fish", "Fish pond (carp)", "fish", "half-acre pond",
                    150_000, 8_000, 0.5, 1.0, 3, Water.HIGH, false, null,
                    Set.of("uttar pradesh", "punjab", "haryana", "madhya pradesh"), Set.of(), Set.of(2, 3, 7, 8),
                    "Needs a reliable water source and clay-holding soil; stock in the right season.", null),
            new Template("div_mentha", "Mentha (mint) cultivation", "leaf", "1-acre plot",
                    20_000, 6_000, 1.0, 1.0, 3, Water.HIGH, false, 5,
                    Set.of("uttar pradesh"),
                    Set.of("rampur", "bareilly", "moradabad", "budaun", "badaun", "sambhal", "barabanki", "lucknow", "bahraich"),
                    Set.of(2, 3),
                    "Established cash crop of the Rohilkhand/Awadh belt; thirsty and distillation is needed.", null),
            new Template("div_machinery", "Farm machinery hiring", "tractor", "implement (e.g. rotavator)",
                    150_000, 5_000, 0.0, 0.0, 2, Water.LOW, false, null,
                    NORTH, Set.of(), Set.of(),
                    "Rent implements to neighbours; works best if you already own a tractor.", null),
            new Template("div_poplar", "Agroforestry (Poplar)", "trees", "1-acre block",
                    25_000, 0, 1.0, 1.0, 5, Water.MEDIUM, false, 72,
                    Set.of("uttar pradesh", "punjab", "haryana"),
                    Set.of("bareilly", "shahjahanpur", "rampur", "bijnor", "moradabad", "saharanpur", "yamunanagar", "karnal", "ludhiana"),
                    Set.of(2, 3, 7, 8),
                    "Long-term asset; you can intercrop in the early years.", "Rs. 4-6 lakh per acre at the 6-7 year harvest")
    );

    public static List<Result> rank(Profile p) {
        double acres = p.landAcres() == null ? 1.0 : Math.max(0, p.landAcres());
        double budget = budgetFor(p.incomeBand());
        boolean lowIncome = budget <= 40_000;
        String state = lower(p.state());
        String district = lower(p.district());
        String soil = lower(p.soilType());
        Water userWater = userWater(p.waterLevel());
        Month month = (p.today() == null ? LocalDate.now() : p.today()).getMonth();

        List<Result> out = new ArrayList<>();
        for (Template t : CATALOG) {
            List<String> reasons = new ArrayList<>();
            int score = 50;

            // --- land
            if (t.minAcres() > 0 && acres < t.minAcres()) {
                score -= 30;
                reasons.add("Needs about " + trim(t.minAcres()) + " acre(s); you have " + trim(acres));
            } else if (t.acresPerUnit() == 0 || t.minAcres() == 0) {
                if (acres < 1.5) { score += 5; reasons.add("Needs very little land"); }
            }

            // --- units sized to land and to own capital
            int unitsByLand = t.acresPerUnit() > 0 ? (int) Math.floor(0.4 * acres / t.acresPerUnit()) : t.maxUnits();
            int unitsByCapital = (int) Math.floor(budget / t.capitalPerUnit()); // own money only; loan is not assumed for scaling
            int units = Math.max(1, Math.min(t.maxUnits(), Math.min(unitsByLand, Math.max(1, unitsByCapital))));
            if (t.acresPerUnit() > 0 && t.acresPerUnit() * units > acres * 0.6 && acres >= t.minAcres()) {
                score -= 10;
                reasons.add("Would take a large share of your land");
            }

            // --- capital vs income band
            if (t.capitalPerUnit() <= budget) {
                score += 15; reasons.add("Start-up cost is within reach for your income band");
            } else if (t.capitalPerUnit() <= 2 * budget) {
                reasons.add("Likely needs part-financing (e.g. a KCC / bank loan)");
            } else {
                score -= 20; reasons.add("High upfront cost compared with your income band");
            }

            int payback = t.monthlyPerUnit() > 0
                    ? (int) Math.ceil(t.capitalPerUnit() / t.monthlyPerUnit())
                    : (t.paybackOverrideMonths() == null ? 0 : t.paybackOverrideMonths());
            if (t.paybackOverrideMonths() != null && t.monthlyPerUnit() > 0) payback = t.paybackOverrideMonths();
            if (lowIncome && t.quickReturns()) { score += 6; reasons.add("Quick returns suit a tight cash position"); }
            if (lowIncome && payback > 36) { score -= 10; reasons.add("Slow payback (" + payback + " months) is hard on a small income"); }

            // --- water
            if (t.water() == Water.HIGH) {
                if (userWater == Water.HIGH) { score += 10; reasons.add("Your water availability supports it"); }
                else if (userWater == Water.LOW) { score -= 25; reasons.add("Needs reliable water; your farm is low-water / rain-fed"); }
            } else if (t.water() == Water.MEDIUM && userWater == Water.LOW) {
                score -= 10; reasons.add("Needs some irrigation; yours is limited");
            } else if (t.water() == Water.LOW && userWater == Water.LOW) {
                score += 8; reasons.add("Works well with limited water");
            }

            // --- soil
            if (t.id().equals("div_fish") && soil.contains("sand")) {
                score -= 8; reasons.add("Sandy soil leaks pond water; lining adds cost");
            }

            // --- region
            if (t.strongStates().contains(state)) { score += 6; reasons.add("Well established in " + p.state()); }
            if (!district.isEmpty() && t.strongDistricts().contains(district)) { score += 8; reasons.add("Proven in " + p.district()); }

            // --- season
            String startAdvice = null;
            if (!t.bestStartMonths().isEmpty()) {
                if (t.bestStartMonths().contains(month.getValue())) {
                    score += 6; startAdvice = "Good season to start now";
                } else {
                    score -= 3; startAdvice = "Better to start in " + monthList(t.bestStartMonths());
                }
            }

            score = Math.max(5, Math.min(98, score));
            String label = score >= 70 ? "STRONG" : score >= 50 ? "POSSIBLE" : "WEAK";

            double capital = t.capitalPerUnit() * units;
            Double central = null, min = null, max = null;
            if (t.monthlyPerUnit() > 0) {
                double c = t.monthlyPerUnit() * units;
                central = round500(c); min = round500(c * 0.7); max = round500(c * 1.2);
            }
            out.add(new Result(t, units, capital, min, central, max, payback, score, label,
                    reasons.size() > 4 ? reasons.subList(0, 4) : reasons, startAdvice));
        }
        out.sort(Comparator.comparingInt(Result::score).reversed().thenComparingInt(Result::paybackMonths));
        return out;
    }

    /** Rough capital a household can put in (own savings); loans are handled separately in rank(). */
    static double budgetFor(String band) {
        String b = band == null ? "" : band.toLowerCase(Locale.ROOT).replace(" ", "");
        if (b.isEmpty()) return 100_000;
        if (b.startsWith("<1") || b.startsWith("below1") || b.startsWith("0-1")) return 40_000;
        if (b.startsWith("1-3")) return 100_000;
        if (b.startsWith("3-5")) return 200_000;
        if (b.startsWith("5") || b.contains("+") || b.startsWith(">")) return 400_000;
        return 100_000;
    }

    static Water userWater(String level) {
        String l = lower(level);
        return switch (l) {
            case "excellent", "good" -> Water.HIGH;
            case "low", "rainfed" -> Water.LOW;
            default -> Water.MEDIUM;
        };
    }

    private static String monthList(Set<Integer> months) {
        List<String> names = new ArrayList<>();
        for (int m : new TreeSet<>(months)) names.add(Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
        return String.join(", ", names);
    }

    private static String lower(String s) { return s == null ? "" : s.trim().toLowerCase(Locale.ROOT); }
    private static double round500(double v) { return Math.max(500, Math.round(v / 500.0) * 500.0); }
    private static String trim(double v) { return v == Math.rint(v) ? String.valueOf((long) v) : String.format(Locale.ROOT, "%.1f", v); }
}
