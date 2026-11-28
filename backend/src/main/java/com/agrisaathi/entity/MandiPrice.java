package com.agrisaathi.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/**
 * Additive columns vs. original schema.sql: district, distance_km.
 * Required because mandiService.getMandiPrices(crop, district) needs to
 * return mandis near the farmer's own district with a distance, and the
 * original schema had no location concept on this table at all.
 */
@Entity
@Table(name = "mandi_prices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MandiPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, length = 60)
    private String crop;

    @Column(name = "mandi_name", nullable = false, length = 120)
    private String mandiName;

    @Column(length = 80)
    private String district;

    @Column(name = "distance_km")
    private Double distanceKm;

    @Column(name = "price_qtl", nullable = false)
    private Double priceQtl;

    @Column(name = "change_pct")
    private Double changePct;

    @Column(name = "price_date")
    private LocalDate priceDate;
}
