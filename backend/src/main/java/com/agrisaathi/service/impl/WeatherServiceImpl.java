package com.agrisaathi.service.impl;

import com.agrisaathi.dto.NotificationResponse;
import com.agrisaathi.dto.WeatherResponse;
import com.agrisaathi.repository.NotificationRepository;
import com.agrisaathi.service.WeatherService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Service;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.List;

@Service
public class WeatherServiceImpl implements WeatherService {
    private final NotificationRepository notificationRepository;
    private final RestClient restClient;

    public WeatherServiceImpl(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(4000);
        f.setReadTimeout(6000);
        this.restClient = RestClient.builder().baseUrl("https://api.open-meteo.com/v1").requestFactory(f).build();
    }

    @Override
    public WeatherResponse getWeather(double lat, double lng) {
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) throw new IllegalArgumentException("Invalid coordinates");
        JsonNode data = restClient.get().uri(uri -> uri.path("/forecast")
                .queryParam("latitude", lat).queryParam("longitude", lng)
                .queryParam("current", "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m")
                .queryParam("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code")
                .queryParam("forecast_days", 7).queryParam("timezone", "auto").build())
                .retrieve().body(JsonNode.class);
        if (data == null) throw new org.springframework.web.client.RestClientException("Empty weather response");
        JsonNode current = data.path("current"); JsonNode daily = data.path("daily");
        List<WeatherResponse.DailyForecast> forecast = new ArrayList<>();
        for (int i = 0; i < daily.path("time").size(); i++) {
            forecast.add(new WeatherResponse.DailyForecast(daily.path("time").get(i).asText(),
                    numberAt(daily, "temperature_2m_min", i), numberAt(daily, "temperature_2m_max", i),
                    numberAt(daily, "precipitation_sum", i), integerAt(daily, "precipitation_probability_max", i), integerAt(daily, "weather_code", i)));
        }
        Month month = LocalDate.now().getMonth();
        boolean rabi = month == Month.OCTOBER || month == Month.NOVEMBER;
        return new WeatherResponse("" + lat + ", " + lng, number(current, "temperature_2m"),
                condition(current.path("weather_code").asInt(-1)), new WeatherResponse.SowingWindow(rabi, rabi ? "Rabi sowing period: check local soil moisture before irrigation." : "Use the local crop calendar and current forecast to plan field work."),
                number(current, "apparent_temperature"), integer(current, "relative_humidity_2m"), number(current, "wind_speed_10m"),
                number(current, "precipitation"), integerAt(daily, "precipitation_probability_max", 0), current.path("time").asText(null), forecast);
    }
    private static Double number(JsonNode n, String key) { return n.path(key).isNumber() ? n.path(key).asDouble() : null; }
    private static Integer integer(JsonNode n, String key) { return n.path(key).isNumber() ? n.path(key).asInt() : null; }
    private static Double numberAt(JsonNode n, String key, int i) { JsonNode a=n.path(key); return a.size()>i && a.get(i).isNumber()?a.get(i).asDouble():null; }
    private static Integer integerAt(JsonNode n, String key, int i) { JsonNode a=n.path(key); return a.size()>i && a.get(i).isNumber()?a.get(i).asInt():null; }
    private static String condition(int code) {
        if (code == 0) return "Clear sky"; if (code <= 3 && code >= 1) return "Partly cloudy";
        if (code == 45 || code == 48) return "Fog"; if (code >= 51 && code <= 67) return "Drizzle / rain";
        if (code >= 71 && code <= 77) return "Snow"; if (code >= 80 && code <= 82) return "Rain showers";
        if (code >= 95) return "Thunderstorm"; return "Weather conditions";
    }
    @Override public List<NotificationResponse> getNotifications(String phone) {
        return notificationRepository.findByUser_PhoneOrderBySentAtDesc(phone).stream()
                .map(n -> new NotificationResponse(n.getId(), n.getType(), n.getMessage(), n.getSentAt(), n.getIsRead())).toList();
    }
}
