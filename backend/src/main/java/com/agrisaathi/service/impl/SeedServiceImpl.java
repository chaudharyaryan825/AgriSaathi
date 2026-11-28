package com.agrisaathi.service.impl;

import com.agrisaathi.dto.SeedResponse;
import com.agrisaathi.repository.SeedRepository;
import com.agrisaathi.service.SeedService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SeedServiceImpl implements SeedService {

    private final SeedRepository seedRepository;

    public SeedServiceImpl(SeedRepository seedRepository) {
        this.seedRepository = seedRepository;
    }

    @Override
    public List<SeedResponse> getByCrop(String crop) {
        return seedRepository.findByCropIgnoreCase(crop).stream()
                .map(s -> new SeedResponse(s.getCrop(), s.getVariety(), s.getNote(), s.getCertificationNo(), s.getVendorRef()))
                .toList();
    }
}
