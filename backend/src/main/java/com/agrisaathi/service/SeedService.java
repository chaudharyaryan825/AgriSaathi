package com.agrisaathi.service;

import com.agrisaathi.dto.SeedResponse;

import java.util.List;

public interface SeedService {
    List<SeedResponse> getByCrop(String crop);
}
