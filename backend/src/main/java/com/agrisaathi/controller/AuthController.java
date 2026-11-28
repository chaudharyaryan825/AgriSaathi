package com.agrisaathi.controller;

import com.agrisaathi.dto.AuthRequest;
import com.agrisaathi.dto.AuthResponse;
import com.agrisaathi.dto.RegisterRequest;
import com.agrisaathi.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Frontend: authService.js
 *   register(phone, password, name) -> POST /api/auth/register
 *   login(phone, password)          -> POST /api/auth/login
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request.phone(), request.password()));
    }
}
