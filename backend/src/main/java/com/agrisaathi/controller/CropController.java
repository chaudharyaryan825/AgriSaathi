package com.agrisaathi.controller;

import com.agrisaathi.dto.CropRecommendationResponse;
import com.agrisaathi.dto.CropReferenceResponse;
import com.agrisaathi.util.CropCatalog;
import com.agrisaathi.dto.ZoneInfoResponse;
import com.agrisaathi.service.RecommendationService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Frontend: cropService.js
 *   getCropRecommendations(profile) -> GET /api/crops/recommendations?landId={profile.landId}
 *   getZoneInfo(profile)            -> GET /api/crops/zone-info?landId={profile.landId}
 * profile.landId is populated by UserController's response, so this
 * requires no frontend changes at all.
 */
@RestController
@RequestMapping("/api/crops")
public class CropController {

    private final RecommendationService recommendationService;

    public CropController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/recommendations")
    public List<CropRecommendationResponse> getRecommendations(@RequestParam String landId, Authentication authentication) {
        return recommendationService.getRecommendations(landId, authentication.getName());
    }

    /** Reference yield/cost per acre for every crop the app knows (used by the profit tools). */
    @GetMapping("/reference")
    public List<CropReferenceResponse> reference() {
        return CropCatalog.CROPS.stream()
                .map(c -> new CropReferenceResponse(c.name(), c.emoji(), c.baseYieldQtlPerAcre(), c.costPerAcre(), c.marketPriceQtl()))
                .toList();
    }

    @GetMapping("/zone-info")
    public ZoneInfoResponse getZoneInfo(@RequestParam String landId, Authentication authentication) {
        return recommendationService.getZoneInfo(landId, authentication.getName());
    }
}
