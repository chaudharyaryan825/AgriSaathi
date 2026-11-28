package com.agrisaathi.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.URI;
import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

/** GET /api/health -> quick liveness check, no DB dependency. */
@RestController
public class HealthController {

    @Value("${app.mandi.base-url:https://api.data.gov.in/resource}")
    private String mandiBaseUrl;

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "service", "agrisaathi-backend",
                "timestamp", Instant.now().toString()
        );
    }

    /** GET /api/health/outbound -> can this server reach the outside services it depends on? (no secrets returned) */
    @GetMapping("/api/health/outbound")
    public Map<String, Object> outbound() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("weather (open-meteo)", probe("https://api.open-meteo.com/v1/forecast?latitude=29.47&longitude=77.7&current=temperature_2m"));
        out.put("mandi (data.gov.in direct)", probe("https://api.data.gov.in/"));
        out.put("mandi (configured base url)", probe(mandiBaseUrl.replaceAll("/+$", "") + "/9ef84268-d588-465a-a308-a864a43d0070?format=json&limit=1"));
        out.put("general internet (example.com)", probe("https://example.com/"));
        return out;
    }

    private static String probe(String url) {
        long start = System.currentTimeMillis();
        String host = URI.create(url).getHost();
        String ips;
        try {
            ips = Arrays.toString(Arrays.stream(InetAddress.getAllByName(host)).map(InetAddress::getHostAddress).toArray());
        } catch (Exception e) {
            return "DNS failed: " + e;
        }
        try {
            HttpURLConnection c = (HttpURLConnection) URI.create(url).toURL().openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(8000);
            int code = c.getResponseCode();
            c.disconnect();
            return "HTTP " + code + " in " + (System.currentTimeMillis() - start) + " ms " + ips;
        } catch (Exception e) {
            return "FAILED after " + (System.currentTimeMillis() - start) + " ms: " + e + " " + ips;
        }
    }
}
