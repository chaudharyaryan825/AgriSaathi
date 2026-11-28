package com.agrisaathi.dto;
/** daysOld: null/0 = today's price; >0 = last saved price, that many days old. */
public record MandiPriceResponse(String mandiName, String district, Double distanceKm, Double priceQtl, Double changePct, Double minPriceQtl, Double maxPriceQtl, String arrivalDate, String source, Integer daysOld) {}
