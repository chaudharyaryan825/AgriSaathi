package com.agrisaathi.repository;

import com.agrisaathi.entity.DiversificationOption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DiversificationOptionRepository extends JpaRepository<DiversificationOption, String> {
    /** The reusable catalog rows (not tied to any specific farmer's land). */
    List<DiversificationOption> findByLandProfileIsNull();
}
