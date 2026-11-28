package com.agrisaathi.repository;

import com.agrisaathi.entity.Seed;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SeedRepository extends JpaRepository<Seed, String> {
    List<Seed> findByCropIgnoreCase(String crop);
}
