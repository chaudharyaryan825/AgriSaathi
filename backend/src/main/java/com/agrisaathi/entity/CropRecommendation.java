package com.agrisaathi.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Stores a snapshot of the last computed recommendation set for a land
 * profile (written by RecommendationService each time it computes fresh
 * results). The rich derived fields the frontend also needs (matchLabel,
 * waterLabel, why, varieties, etc.) are NOT stored here — they're pure
 * functions of crop-catalog data + these numbers, recomputed on read by
 * the service so the API response always matches recommendationEngine.js
 * exactly without duplicating derived/presentation data in the DB.
 */
@Entity
@Table(name = "crop_recommendations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CropRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "land_id", nullable = false)
    private LandProfile landProfile;

    @Column(nullable = false, length = 60)
    private String crop;

    @Column(length = 20)
    private String season;

    @Column(name = "rank_position", nullable = false)
    private Integer rankPosition;

    @Column(name = "est_yield_qtl_per_acre")
    private Double estYieldQtlPerAcre;

    @Column(name = "est_input_cost_per_acre")
    private Double estInputCostPerAcre;

    @Column(name = "est_profit_per_acre")
    private Double estProfitPerAcre;

    @Column(length = 500)
    private String reason;
}
