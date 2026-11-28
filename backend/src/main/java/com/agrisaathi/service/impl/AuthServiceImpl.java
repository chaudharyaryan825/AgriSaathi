package com.agrisaathi.service.impl;

import com.agrisaathi.dto.AuthResponse;
import com.agrisaathi.dto.RegisterRequest;
import com.agrisaathi.dto.UserResponse;
import com.agrisaathi.entity.LandProfile;
import com.agrisaathi.entity.User;
import com.agrisaathi.exception.ApiException;
import com.agrisaathi.mapper.UserMapper;
import com.agrisaathi.repository.LandProfileRepository;
import com.agrisaathi.repository.UserRepository;
import com.agrisaathi.service.AuthService;
import com.agrisaathi.util.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final LandProfileRepository landProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthServiceImpl(
            UserRepository userRepository,
            LandProfileRepository landProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.landProfileRepository = landProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByPhone(request.phone())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this phone number already exists.");
        }
        User user = User.builder()
                .name(request.name())
                .phone(request.phone())
                .passwordHash(passwordEncoder.encode(request.password()))
                .language("en")
                .build();
        userRepository.save(user);

        String token = jwtService.generateToken(user.getPhone(), user.getId());
        // Freshly registered users have no land profile yet -> profile is null,
        // matching UserContext.jsx's registerAccount() branch.
        return new AuthResponse(token, user.getPhone(), user.getName(), null);
    }

    @Override
    public AuthResponse login(String phone, String password) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid phone number or password."));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid phone number or password.");
        }

        String token = jwtService.generateToken(user.getPhone(), user.getId());
        LandProfile land = landProfileRepository.findFirstByUserIdOrderByIdAsc(user.getId()).orElse(null);
        UserResponse profile = land != null ? UserMapper.toResponse(user, land) : null;

        return new AuthResponse(token, user.getPhone(), user.getName(), profile);
    }
}
