package com.agrisaathi.controller;

import com.agrisaathi.dto.UserRequest;
import com.agrisaathi.dto.UserResponse;
import com.agrisaathi.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * Frontend: userService.js
 *   getCurrentUser()          -> GET  /api/users/me
 *   createOrUpdateProfile(p)  -> POST /api/users
 * The target user is resolved from the JWT (Authentication#getName() is
 * the phone number set by JwtAuthFilter) — not from a path/body field.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserResponse getCurrentUser(Authentication authentication) {
        return userService.getCurrentUser(authentication.getName());
    }

    /** Right to erasure: removes the caller's account and all data stored about it. */
    @DeleteMapping("/me")
    public void deleteAccount(Authentication authentication) {
        userService.deleteAccount(authentication.getName());
    }

    @PostMapping
    public UserResponse createOrUpdateProfile(
            Authentication authentication,
            @Valid @RequestBody UserRequest request
    ) {
        return userService.createOrUpdateProfile(authentication.getName(), request);
    }
}
