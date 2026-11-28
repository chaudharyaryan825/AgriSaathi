package com.agrisaathi.controller;

import com.agrisaathi.dto.MandiAlertRequest;
import com.agrisaathi.dto.MandiPriceResponse;
import com.agrisaathi.dto.MarketBoardResponse;
import com.agrisaathi.dto.PriceHistoryResponse;
import com.agrisaathi.dto.StateAverageResponse;
import com.agrisaathi.service.MandiService;
import com.agrisaathi.util.GeoUtil;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Frontend: mandiService.js
 *   getMandiPrices(crop, district, state, lat, lng) -> GET /api/mandi/prices?crop=&district=&state=&lat=&lng=
 *   subscribeToPriceAlert(userId,crop,pct)  -> POST /api/mandi/alerts */
@RestController
@RequestMapping("/api/mandi")
public class MandiController {

    private final MandiService mandiService;

    public MandiController(MandiService mandiService) {
        this.mandiService = mandiService;
    }

    @GetMapping("/prices")
    public List<MandiPriceResponse> getPrices(@RequestParam String crop, @RequestParam String district,
                                              @RequestParam(required = false) String state,
                                              @RequestParam(required = false) Double lat,
                                              @RequestParam(required = false) Double lng) {
        return mandiService.getPrices(crop, GeoUtil.asciiFold(district), GeoUtil.asciiFold(state), lat, lng);
    }

    @GetMapping("/board")
    public MarketBoardResponse board(@RequestParam String district,
                                     @RequestParam(required = false) String state,
                                     @RequestParam(required = false) Double lat,
                                     @RequestParam(required = false) Double lng) {
        return mandiService.getBoard(GeoUtil.asciiFold(district), GeoUtil.asciiFold(state), lat, lng);
    }

    @GetMapping("/history")
    public PriceHistoryResponse history(@RequestParam String crop, @RequestParam String district,
                                        @RequestParam(required = false) String state,
                                        @RequestParam(required = false) Integer days) {
        return mandiService.getHistory(crop, GeoUtil.asciiFold(district), GeoUtil.asciiFold(state), days);
    }

    @GetMapping("/state-average")
    public StateAverageResponse stateAverage(@RequestParam String crop, @RequestParam String state) {
        return mandiService.getStateAverage(crop, GeoUtil.asciiFold(state));
    }

    @PostMapping("/alerts")
    public void subscribe(@Valid @RequestBody MandiAlertRequest request, Authentication authentication) {
        // The subscriber is always the logged-in user; a userId in the body is ignored.
        mandiService.subscribeAlert(authentication.getName(), request.crop(), request.thresholdPct());
    }
}
