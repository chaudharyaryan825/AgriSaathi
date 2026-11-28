package com.agrisaathi.service;

import com.agrisaathi.dto.NotificationResponse;
import com.agrisaathi.dto.WeatherResponse;

import java.util.List;

public interface WeatherService {
    WeatherResponse getWeather(double lat, double lng);
    /** Notifications of the logged-in user (phone = JWT subject). */
    List<NotificationResponse> getNotifications(String phone);
}
