package com.agrisaathi.dto;

/**
 * State-wide picture for one crop from today's feed: the simple average of each reporting market's modal price
 * (the feed has no arrival quantities, so markets are weighted equally). Not a yearly average.
 */
public record StateAverageResponse(String state, String crop, Double avgModal, Double lowestMarket, Double highestMarket,
                                   int markets, String asOf, String source, String note) {}
