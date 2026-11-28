package com.agrisaathi.controller;

import com.agrisaathi.dto.DiversificationResponse;
import com.agrisaathi.service.DiversificationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Frontend: diversificationService.js
 *   getDiversificationOptions(profile) -> GET /api/diversification/options?landAcres=&incomeBand= */
@RestController
@RequestMapping("/api/diversification")
public class DiversificationController {

    private final DiversificationService diversificationService;

    public DiversificationController(DiversificationService diversificationService) {
        this.diversificationService = diversificationService;
    }

    @GetMapping("/options")
    public List<DiversificationResponse> getOptions(
            @RequestParam(required = false) Double landAcres,
            @RequestParam(required = false) String incomeBand,
            @RequestParam(required = false) String waterLevel,
            @RequestParam(required = false) String irrigationSource,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String soilType
    ) {
        return diversificationService.getOptions(landAcres, incomeBand, waterLevel, irrigationSource, state, district, soilType);
    }
}
