package com.agrisaathi.mapper;

import com.agrisaathi.dto.LocationDto;
import com.agrisaathi.dto.UserResponse;
import com.agrisaathi.entity.LandProfile;
import com.agrisaathi.entity.User;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public class UserMapper {

    private UserMapper() {}

    /** @param land nullable — a user who hasn't finished onboarding has none yet. */
    public static UserResponse toResponse(User user, LandProfile land) {
        if (land == null) {
            return new UserResponse(
                    user.getId(), user.getName(), user.getPhone(), user.getLanguage(),
                    user.getIncomeBand(), null, null, null, null, null,
                    null, null, null, Collections.emptyList(), user.getCreatedAt()
            );
        }
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getLanguage(),
                user.getIncomeBand(),
                land.getId(),
                new LocationDto(land.getState(), land.getDistrict(), land.getCity(), land.getLat(), land.getLng()),
                land.getAcreage(),
                land.getLandAreaRaw(),
                land.getLandUnit(),
                land.getSoilType(),
                land.getWaterLevel(),
                land.getIrrigationSource(),
                splitCrops(land.getPastCrops()),
                user.getCreatedAt()
        );
    }

    public static List<String> splitCrops(String csv) {
        if (csv == null || csv.isBlank()) return Collections.emptyList();
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public static String joinCrops(List<String> crops) {
        if (crops == null || crops.isEmpty()) return "";
        return String.join(",", crops);
    }
}
