package com.agrisaathi.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * land_id is nullable here even though the original schema implies a
 * required FK: the frontend's actual read endpoint
 * (getDiversificationOptions) ranks a small static catalog by
 * landAcres/incomeBand query params directly, with no landId in the
 * request. Rows with land_id = NULL are the reusable catalog; a non-null
 * land_id would represent a per-farmer snapshot if that's added later.
 */
@Entity
@Table(name = "diversification_options")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiversificationOption {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "land_id", nullable = true)
    private LandProfile landProfile;

    @Column(nullable = false, length = 80)
    private String type;

    @Column(name = "est_monthly_income")
    private Double estMonthlyIncome;

    @Column(length = 255)
    private String notes;

    /** Used only for catalog ranking (e.g. "needs > 1 acre"); not returned directly. */
    @Column(name = "min_land_acres")
    private Double minLandAcres;

    @Column(name = "low_startup_cost")
    private Boolean lowStartupCost;
}
