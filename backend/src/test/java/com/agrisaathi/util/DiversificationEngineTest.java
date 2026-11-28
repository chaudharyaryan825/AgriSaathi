package com.agrisaathi.util;

import com.agrisaathi.util.DiversificationEngine.Profile;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class DiversificationEngineTest {

    private static final LocalDate OCT = LocalDate.of(2026, 10, 30);

    @Test
    void resultsDifferByProfile() {
        var small = DiversificationEngine.rank(new Profile(0.5, "<1 LPA", "rainfed", "Rainfall", "Rajasthan", "Jaipur", "Sandy", OCT));
        var big = DiversificationEngine.rank(new Profile(10.0, "5+ LPA", "excellent", "Canal", "Punjab", "Ludhiana", "Alluvial", OCT));
        assertNotEquals(small.get(0).template().id(), big.get(0).template().id());
    }

    @Test
    void waterHungryOptionsAreRankedDownWithoutWater() {
        var r = DiversificationEngine.rank(new Profile(3.0, "1-3 LPA", "rainfed", null, "Uttar Pradesh", "Bareilly", null, OCT));
        int fish = r.stream().filter(x -> x.template().id().equals("div_fish")).findFirst().orElseThrow().score();
        assertTrue(fish < 50);
    }

    @Test
    void seasonChangesAdvice() {
        var oct = DiversificationEngine.rank(new Profile(2.0, "1-3 LPA", "good", null, "Uttar Pradesh", "Bareilly", null, OCT));
        var jun = DiversificationEngine.rank(new Profile(2.0, "1-3 LPA", "good", null, "Uttar Pradesh", "Bareilly", null, LocalDate.of(2026, 6, 15)));
        var mOct = oct.stream().filter(x -> x.template().id().equals("div_mushroom")).findFirst().orElseThrow();
        var mJun = jun.stream().filter(x -> x.template().id().equals("div_mushroom")).findFirst().orElseThrow();
        assertTrue(mOct.score() > mJun.score());
    }

    @Test
    void handlesMissingProfileFields() {
        assertFalse(DiversificationEngine.rank(new Profile(null, null, null, null, null, null, null, null)).isEmpty());
    }
}
