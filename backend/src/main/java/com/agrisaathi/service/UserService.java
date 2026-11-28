package com.agrisaathi.service;

import com.agrisaathi.dto.UserRequest;
import com.agrisaathi.dto.UserResponse;
import com.agrisaathi.entity.LandProfile;
import com.agrisaathi.entity.User;

public interface UserService {
    /** @return null if this phone has no account (shouldn't happen for an
     * authenticated request, but callers should handle it defensively). */
    User getUserEntityByPhone(String phone);

    /** @return this user's single active land profile, or null if they
     * haven't completed onboarding yet. */
    LandProfile getLandProfileOrNull(User user);

    UserResponse getCurrentUser(String phone);

    /** Upsert: creates the land profile on first call, updates it on
     * subsequent calls (Onboarding submit + Profile-page edits both hit
     * this same endpoint). */
    UserResponse createOrUpdateProfile(String phone, UserRequest request);

    /** Permanently deletes the account and everything stored about it (profile, land, notifications). */
    void deleteAccount(String phone);
}
