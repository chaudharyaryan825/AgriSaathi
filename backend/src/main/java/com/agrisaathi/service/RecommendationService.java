package com.agrisaathi.service;

import com.agrisaathi.dto.CropRecommendationResponse;
import com.agrisaathi.dto.ZoneInfoResponse;

import java.util.List;

public interface RecommendationService {
    /** Frontend: cropService.getCropRecommendations -> GET /api/crops/recommendations?landId= */
    List<CropRecommendationResponse> getRecommendations(String landId, String phone);

    /** Frontend: cropService.getZoneInfo -> GET /api/crops/zone-info?landId= */
    ZoneInfoResponse getZoneInfo(String landId, String phone);
}
