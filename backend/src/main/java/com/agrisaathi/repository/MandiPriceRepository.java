package com.agrisaathi.repository;

import com.agrisaathi.entity.MandiPrice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MandiPriceRepository extends JpaRepository<MandiPrice, String> {
    List<MandiPrice> findByCropIgnoreCaseAndDistrictIgnoreCaseOrderByDistanceKmAsc(String crop, String district);
    List<MandiPrice> findByCropIgnoreCase(String crop);
    List<MandiPrice> findByDistrictIgnoreCase(String district);
}
