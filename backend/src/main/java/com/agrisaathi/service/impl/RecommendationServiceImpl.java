package com.agrisaathi.service.impl;

import com.agrisaathi.dto.*;
import com.agrisaathi.entity.LandProfile;
import com.agrisaathi.exception.ApiException;
import com.agrisaathi.repository.LandProfileRepository;
import com.agrisaathi.service.RecommendationService;
import com.agrisaathi.util.CropCatalog;
import com.agrisaathi.util.RecommendationEngine;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RecommendationServiceImpl implements RecommendationService {

    private static final int TOP_N = CropCatalog.CROPS.size();

    private final LandProfileRepository landProfileRepository;

    public RecommendationServiceImpl(
            LandProfileRepository landProfileRepository
    ) {
        this.landProfileRepository = landProfileRepository;
    }

    /** 404 (not 403) for someone else's land too, so ids of other farmers' land cannot be probed. */
    private LandProfile requireLand(String landId, String phone) {
        return landProfileRepository.findByIdAndUser_Phone(landId, phone)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Land profile not found."));
    }

    @Override
    public List<CropRecommendationResponse> getRecommendations(String landId, String phone) {
        LandProfile land = requireLand(landId, phone);

        List<RecommendationEngine.Scored> ranked = RecommendationEngine.rankAll(
                land.getSoilType(), land.getWaterLevel(), land.getState(),
                land.getAcreage() == null ? 1 : land.getAcreage()
        ).stream().limit(TOP_N).toList();

        List<CropRecommendationResponse> responses = new ArrayList<>();

        for (int i = 0; i < ranked.size(); i++) {
            RecommendationEngine.Scored s = ranked.get(i);
            CropCatalog.CropDefinition crop = s.crop();
            int rank = i + 1;

            List<VarietyDto> varieties = crop.varieties().stream()
                    .map(v -> new VarietyDto(v.name(), v.duration(), v.yield(), v.climate(), v.resistance()))
                    .toList();

            ProfitInfoDto profitInfo = new ProfitInfoDto(
                    RecommendationEngine.profitLabel(s.econ().profitPerAcre()).label(),
                    RecommendationEngine.profitLabel(s.econ().profitPerAcre()).emoji(),
                    s.econ().yieldQtl(), s.econ().revenue(), s.econ().cost(), s.econ().profit(), s.econ().profitPerAcre()
            );

            responses.add(new CropRecommendationResponse(
                    crop.id(), crop.name(), crop.emoji(), crop.season(),
                    List.of(crop.durationMin(), crop.durationMax()),
                    rank, i < CropCatalog.RANK_TAGS.size() ? CropCatalog.RANK_TAGS.get(i) : "Additional Option",
                    RecommendationEngine.matchLabel(s.score()),
                    RecommendationEngine.waterLabel(crop.waterNeed()),
                    RecommendationEngine.riskLabel(crop.riskLevel()),
                    profitInfo,
                    s.why(), s.isPopularInRegion(),
                    crop.advantages(), crop.risks(), varieties
            ));

        }

        // This is a GET endpoint: calculate and return recommendations without
        // writing snapshot rows. Persisting on every page load caused duplicate
        // or stale-row constraint failures for existing databases.
        return responses;
    }

    @Override
    public ZoneInfoResponse getZoneInfo(String landId, String phone) {
        LandProfile land = requireLand(landId, phone);

        String soilType = (land.getSoilType() == null || land.getSoilType().isBlank())
                ? "Not specified" : land.getSoilType();

        String topSeason = RecommendationEngine.rankAll(
                land.getSoilType(), land.getWaterLevel(), land.getState(),
                land.getAcreage() == null ? 1 : land.getAcreage()
        ).get(0).crop().season();

        String zone = switch (land.getState() == null ? "" : land.getState()) {
            case "Uttar Pradesh" -> "Upper Gangetic Plains";
            case "Bihar" -> "Middle Gangetic Plains";
            case "Punjab", "Haryana" -> "Trans-Gangetic Plains";
            case "Rajasthan" -> "Thar / Arid Zone";
            case "Madhya Pradesh" -> "Central Plateau";
            default -> "General Agro-Climatic Zone";
        };

        return new ZoneInfoResponse(soilType, topSeason, zone);
    }
}
