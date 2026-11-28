package com.agrisaathi.util;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class RecommendationEngineTest {

    @Test
    void rankAllReturnsEntireCatalogSortedByScoreDescending() {
        List<RecommendationEngine.Scored> ranked =
                RecommendationEngine.rankAll("Loamy", "good", "Uttar Pradesh", 2.0);

        assertThat(ranked).hasSize(CropCatalog.CROPS.size());
        for (int i = 0; i < ranked.size() - 1; i++) {
            assertThat(ranked.get(i).score()).isGreaterThanOrEqualTo(ranked.get(i + 1).score());
        }
    }

    @Test
    void exactSoilMatchScoresHigherThanMismatch() {
        CropCatalog.CropDefinition wheat = CropCatalog.CROPS.stream()
                .filter(c -> c.id().equals("wheat")).findFirst().orElseThrow();

        double matchScore = RecommendationEngine.soilFit(wheat, "Loamy");
        double mismatchScore = RecommendationEngine.soilFit(wheat, "Sandy");

        assertThat(matchScore).isEqualTo(1.0);
        assertThat(mismatchScore).isLessThan(matchScore);
    }

    @Test
    void unknownSoilFallsBackToNeutralScore() {
        CropCatalog.CropDefinition wheat = CropCatalog.CROPS.get(0);
        assertThat(RecommendationEngine.soilFit(wheat, "I don't know")).isEqualTo(0.6);
    }

    @Test
    void economicsScaleLinearlyWithLandSize() {
        CropCatalog.CropDefinition wheat = CropCatalog.CROPS.stream()
                .filter(c -> c.id().equals("wheat")).findFirst().orElseThrow();

        RecommendationEngine.Economics oneAcre = RecommendationEngine.computeEconomics(wheat, 1);
        RecommendationEngine.Economics twoAcres = RecommendationEngine.computeEconomics(wheat, 2);

        assertThat(twoAcres.revenue()).isEqualTo(oneAcre.revenue() * 2);
        assertThat(twoAcres.profitPerAcre()).isEqualTo(oneAcre.profitPerAcre()); // per-acre figure is scale-invariant
    }

    @Test
    void lowWaterAvailabilityPenalisesThirstyCrops() {
        CropCatalog.CropDefinition potato = CropCatalog.CROPS.stream()
                .filter(c -> c.id().equals("potato")).findFirst().orElseThrow(); // waterNeed = 3

        double goodWater = RecommendationEngine.waterFit(potato, CropCatalog.waterScoreFor("excellent"));
        double poorWater = RecommendationEngine.waterFit(potato, CropCatalog.waterScoreFor("low"));

        assertThat(poorWater).isLessThan(goodWater);
    }
}
