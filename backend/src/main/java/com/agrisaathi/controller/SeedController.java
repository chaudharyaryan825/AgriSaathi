package com.agrisaathi.controller;

import com.agrisaathi.dto.SeedResponse;
import com.agrisaathi.service.SeedService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Frontend: seedService.js getSeedRecommendations(crop) -> GET /api/seeds?crop=
 * Not currently called by any live screen (SeedAdvisor.jsx uses varieties
 * embedded in the crop recommendation response instead) — kept available
 * per schema/doc requirement. */
@RestController
@RequestMapping("/api/seeds")
public class SeedController {

    private final SeedService seedService;

    public SeedController(SeedService seedService) {
        this.seedService = seedService;
    }

    @GetMapping
    public List<SeedResponse> getByCrop(@RequestParam String crop) {
        return seedService.getByCrop(crop);
    }
}
