package com.agrisaathi.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/** Uses only the bundled district table: no network (the service's online lookup is disabled by default here). */
class GeocodingServiceTest {

    private GeocodingService service() {
        GeocodingService g = new GeocodingService();
        g.loadBundled();
        return g;
    }

    @Test
    void bundledDistrictResolvesWithoutNetwork() {
        var p = service().locate("Muzaffarnagar", "Uttar Pradesh");
        assertTrue(p.isPresent());
        assertEquals(29.47, p.get()[0], 0.05);
        assertEquals(77.70, p.get()[1], 0.05);
    }

    @Test
    void aliasesAndCaseAreHandled() {
        assertTrue(service().locate("ALLAHABAD", "uttar pradesh").isPresent());
        assertTrue(service().locate("Kheri", "Uttar Pradesh").isPresent());
    }

    @Test
    void unknownPlaceIsEmptyNotGuessed() {
        assertTrue(service().locate("Khandwa", "Uttar Pradesh").isEmpty());
    }
}
