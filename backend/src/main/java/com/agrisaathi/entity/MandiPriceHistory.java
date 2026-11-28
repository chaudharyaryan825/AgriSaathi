package com.agrisaathi.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.time.LocalDate;

/**
 * One saved AGMARKNET price row (market + commodity + variety + arrival date).
 * The government feed only serves the current day, so this table is how the app builds its own history.
 * Duplicates are avoided in code (MandiServiceImpl.saveRows), not by a DB constraint.
 */
@Entity
@Table(name = "mandi_price_history",
        indexes = {@Index(name = "idx_mph_place_date", columnList = "state,district,arrival_date")})
public class MandiPriceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(length = 60) private String state;
    @Column(length = 80) private String district;
    @Column(length = 120) private String market;
    @Column(length = 80) private String commodity;
    @Column(length = 80) private String variety;

    @Column(name = "min_price") private Double minPrice;
    @Column(name = "max_price") private Double maxPrice;
    @Column(name = "modal_price") private Double modalPrice;
    @Column(name = "arrival_date") private LocalDate arrivalDate;
    @Column(name = "captured_at") private Instant capturedAt;

    public MandiPriceHistory() {}

    public String getId() { return id; }
    public String getState() { return state; }
    public void setState(String v) { this.state = v; }
    public String getDistrict() { return district; }
    public void setDistrict(String v) { this.district = v; }
    public String getMarket() { return market; }
    public void setMarket(String v) { this.market = v; }
    public String getCommodity() { return commodity; }
    public void setCommodity(String v) { this.commodity = v; }
    public String getVariety() { return variety; }
    public void setVariety(String v) { this.variety = v; }
    public Double getMinPrice() { return minPrice; }
    public void setMinPrice(Double v) { this.minPrice = v; }
    public Double getMaxPrice() { return maxPrice; }
    public void setMaxPrice(Double v) { this.maxPrice = v; }
    public Double getModalPrice() { return modalPrice; }
    public void setModalPrice(Double v) { this.modalPrice = v; }
    public LocalDate getArrivalDate() { return arrivalDate; }
    public void setArrivalDate(LocalDate v) { this.arrivalDate = v; }
    public Instant getCapturedAt() { return capturedAt; }
    public void setCapturedAt(Instant v) { this.capturedAt = v; }
}
