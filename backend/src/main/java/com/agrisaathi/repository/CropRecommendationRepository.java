package com.agrisaathi.repository;

import com.agrisaathi.entity.CropRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CropRecommendationRepository extends JpaRepository<CropRecommendation, String> {
    List<CropRecommendation> findByLandProfileIdOrderByRankPositionAsc(String landId);
    void deleteByLandProfileId(String landId);
}
