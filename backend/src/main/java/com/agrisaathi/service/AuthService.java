package com.agrisaathi.service;

import com.agrisaathi.dto.AuthResponse;
import com.agrisaathi.dto.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(String phone, String password);
}
