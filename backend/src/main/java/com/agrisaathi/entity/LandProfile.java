package com.agrisaathi.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Additive columns vs. the original schema.sql: city, land_area_raw,
 * land_unit, water_level, irrigation_source, past_crops. All nullable —
 * required because the existing Onboarding.jsx form already collects
 * these fields and sends them in the profile payload; without them we'd
 * silently drop data the frontend already gathers.
 * past_crops is stored as a simple comma-separated string (not a join
 * table) to keep this a college-project-appropriate design.
 */
@Entity
@Table(name = "land_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LandProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private Double acreage;

    @Column(name = "soil_type", length = 40)
    private String soilType;

    @Column(length = 80)
    private String district;

    @Column(length = 80)
    private String state;

    @Column(length = 120)
    private String city;

    @Column(name = "land_area_raw", length = 20)
    private String landAreaRaw;

    @Column(name = "land_unit", length = 20)
    private String landUnit;

    @Column(name = "water_level", length = 20)
    private String waterLevel;

    @Column(name = "irrigation_source", length = 40)
    private String irrigationSource;

    @Column(name = "past_crops", length = 255)
    private String pastCrops; // comma-separated

    private Double lat;
    private Double lng;

    @OneToMany(mappedBy = "landProfile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<CropRecommendation> cropRecommendations = new ArrayList<>();

    @OneToMany(mappedBy = "landProfile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<DiversificationOption> diversificationOptions = new ArrayList<>();
}
