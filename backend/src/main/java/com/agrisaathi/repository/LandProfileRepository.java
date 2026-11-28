package com.agrisaathi.repository;

import com.agrisaathi.entity.LandProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LandProfileRepository extends JpaRepository<LandProfile, String> {
    /** MVP treats one user as having a single active land profile. */
    Optional<LandProfile> findFirstByUserIdOrderByIdAsc(String userId);
    List<LandProfile> findByUserId(String userId);
    /** Only returns the land if it belongs to the user with this phone (the JWT subject). */
    Optional<LandProfile> findByIdAndUser_Phone(String id, String phone);
}
