package com.agrisaathi.entity;

import jakarta.persistence.*;
import lombok.*;

/** Backs GET /api/seeds?crop= — not currently called by the live UI
 * (SeedAdvisor.jsx now reads varieties embedded in the recommendation
 * response instead), but implemented per schema/doc requirement and
 * kept available for future use. */
@Entity
@Table(name = "seeds")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Seed {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, length = 60)
    private String crop;

    @Column(length = 80)
    private String variety;

    @Column(length = 255)
    private String note;

    @Column(name = "certification_no", length = 60)
    private String certificationNo;

    @Column(name = "vendor_ref", length = 120)
    private String vendorRef;
}
