package com.agrisaathi.dto;

import java.util.List;

/** Day-by-day prices for one crop in one district, built from the app's own saved snapshots. */
public record PriceHistoryResponse(String district, String crop, int daysRequested, List<Point> points, String note) {
    /** One day: modal price averaged across the district's markets (and across varieties). */
    public record Point(String date, double avgModal, double minModal, double maxModal, int markets) {}
}
