package com.agrisaathi.service.impl;

import com.agrisaathi.dto.UserRequest;
import com.agrisaathi.dto.UserResponse;
import com.agrisaathi.entity.LandProfile;
import com.agrisaathi.entity.User;
import com.agrisaathi.exception.ApiException;
import com.agrisaathi.mapper.UserMapper;
import com.agrisaathi.repository.LandProfileRepository;
import com.agrisaathi.repository.UserRepository;
import com.agrisaathi.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final LandProfileRepository landProfileRepository;

    public UserServiceImpl(UserRepository userRepository, LandProfileRepository landProfileRepository) {
        this.userRepository = userRepository;
        this.landProfileRepository = landProfileRepository;
    }

    @Override
    public User getUserEntityByPhone(String phone) {
        return userRepository.findByPhone(phone)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found for phone " + phone));
    }

    @Override
    public LandProfile getLandProfileOrNull(User user) {
        return landProfileRepository.findFirstByUserIdOrderByIdAsc(user.getId()).orElse(null);
    }

    @Override
    public UserResponse getCurrentUser(String phone) {
        User user = getUserEntityByPhone(phone);
        LandProfile land = getLandProfileOrNull(user);
        return UserMapper.toResponse(user, land);
    }

    @Override
    @Transactional
    public UserResponse createOrUpdateProfile(String phone, UserRequest request) {
        User user = getUserEntityByPhone(phone);

        if (request.name() != null && !request.name().isBlank()) {
            user.setName(request.name());
        }
        if (request.language() != null) user.setLanguage(request.language());
        if (request.incomeBand() != null) user.setIncomeBand(request.incomeBand());
        userRepository.save(user);

        LandProfile land = getLandProfileOrNull(user);
        if (land == null) {
            land = LandProfile.builder().user(user).build();
        }

        land.setAcreage(request.landAcres());
        land.setSoilType(request.soilType());
        land.setDistrict(request.location().district());
        land.setState(request.location().state());
        land.setCity(request.location().city());
        land.setLat(request.location().lat());
        land.setLng(request.location().lng());
        land.setLandAreaRaw(request.landAreaRaw());
        land.setLandUnit(request.landUnit());
        land.setWaterLevel(request.waterLevel());
        land.setIrrigationSource(request.irrigationSource());
        land.setPastCrops(UserMapper.joinCrops(request.pastCrops()));

        landProfileRepository.save(land);

        return UserMapper.toResponse(user, land);
    }

    @Override
    @Transactional
    public void deleteAccount(String phone) {
        // land profiles (and their recommendations) and notifications are removed by the cascade on User
        userRepository.delete(getUserEntityByPhone(phone));
    }
}
