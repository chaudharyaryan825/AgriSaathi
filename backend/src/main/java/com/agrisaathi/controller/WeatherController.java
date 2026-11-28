package com.agrisaathi.controller;

import com.agrisaathi.dto.NotificationResponse;
import com.agrisaathi.dto.WeatherResponse;
import com.agrisaathi.service.WeatherService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Frontend: weatherService.js
 *   getWeather(lat,lng)     -> GET /api/weather?lat=&lng=
 *   getNotifications()      -> GET /api/notifications (the logged-in user's; any userId param is ignored) */
@RestController
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping("/api/weather")
    public WeatherResponse getWeather(@RequestParam double lat, @RequestParam double lng) {
        return weatherService.getWeather(lat, lng);
    }

    @GetMapping("/api/notifications")
    public List<NotificationResponse> getNotifications(Authentication authentication) {
        return weatherService.getNotifications(authentication.getName());
    }
}
