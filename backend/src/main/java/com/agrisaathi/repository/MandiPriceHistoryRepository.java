package com.agrisaathi.repository;

import com.agrisaathi.entity.MandiPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface MandiPriceHistoryRepository extends JpaRepository<MandiPriceHistory, String> {

    List<MandiPriceHistory> findByStateIgnoreCaseAndDistrictIgnoreCaseAndArrivalDateGreaterThanEqual(String state, String district, LocalDate from);

    List<MandiPriceHistory> findByDistrictIgnoreCaseAndArrivalDateGreaterThanEqual(String district, LocalDate from);

    List<MandiPriceHistory> findByStateIgnoreCaseAndArrivalDate(String state, LocalDate date);

    List<MandiPriceHistory> findByStateIgnoreCaseAndDistrictIgnoreCaseAndArrivalDate(String state, String district, LocalDate date);
}
