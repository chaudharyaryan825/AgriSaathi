package com.agrisaathi.service;

import com.agrisaathi.dto.DiversificationResponse;

import java.util.List;

public interface DiversificationService {
    /** Scores every alternative-income option against the farmer's land, income band, water, soil,
     * location and the current month, best fit first. All parameters are optional. */
    List<DiversificationResponse> getOptions(Double landAcres, String incomeBand, String waterLevel,
                                             String irrigationSource, String state, String district, String soilType);
}
