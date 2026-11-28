package com.agrisaathi.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GeoUtilTest {
    @Test
    void delhiToMumbaiIsAbout1150Km() {
        assertEquals(1150, GeoUtil.haversineKm(28.61, 77.21, 19.08, 72.88), 20);
    }

    @Test
    void validatesCoordinates() {
        assertTrue(GeoUtil.validCoords(28.4, 79.4));
        assertFalse(GeoUtil.validCoords(null, 79.4));
        assertFalse(GeoUtil.validCoords(0.0, 0.0));
        assertFalse(GeoUtil.validCoords(95.0, 10.0));
    }
}
