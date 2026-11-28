package com.agrisaathi.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;
import java.util.concurrent.*;

/**
 * Resolves "district, state" to a coordinate using the free Open-Meteo geocoding API
 * (same provider the app already uses for weather - no API key). Results are cached
 * in memory; network failures are NOT cached so a later call can succeed.
 *
 * The coordinate is the district's administrative seat, so distances derived from it
 * are approximate ("about X km"), not road distance to a specific mandi.
 */
@Service
public class GeocodingService {

    private static final Logger log = LoggerFactory.getLogger(GeocodingService.class);

    private final Map<String, Optional<double[]>> cache = new ConcurrentHashMap<>();
    private final ExecutorService pool = Executors.newFixedThreadPool(8, r -> {
        Thread t = new Thread(r, "geocode");
        t.setDaemon(true);
        return t;
    });
    private final RestClient client;
    /** "state|district-or-alias" (letters only) -> {lat, lng}; bundled, so no network needed for these. */
    private final Map<String, double[]> bundled = new HashMap<>();
    private record Seat(String state, String district, double lat, double lng) {}
    private final List<Seat> seats = new ArrayList<>();

    @Value("${app.geocoding.enabled:true}")
    private boolean enabled;

    @PostConstruct
    void loadBundled() {
        try (var in = getClass().getResourceAsStream("/district-centroids.json")) {
            if (in == null) return;
            JsonNode root = new ObjectMapper().readTree(in);
            for (JsonNode e : root.path("entries")) {
                double[] p = {e.path("lat").asDouble(), e.path("lng").asDouble()};
                seats.add(new Seat(e.path("state").asText(""), e.path("district").asText(""), p[0], p[1]));
                String st = norm(e.path("state").asText(""));
                bundled.put(st + "|" + norm(e.path("district").asText("")), p);
                for (JsonNode a : e.path("aliases")) bundled.put(st + "|" + norm(a.asText("")), p);
            }
            log.info("Loaded {} bundled district coordinates.", bundled.size());
        } catch (Exception ex) {
            log.warn("Could not load district-centroids.json: {}", ex.toString());
        }
    }

    public GeocodingService() {
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(3000);
        f.setReadTimeout(4000);
        this.client = RestClient.builder().baseUrl("https://geocoding-api.open-meteo.com/v1").requestFactory(f).build();
    }

    /** @return {lat, lng}, or empty when unknown / lookup failed. */
    public Optional<double[]> locate(String district, String state) {
        if (district == null || district.isBlank()) return Optional.empty();
        double[] known = bundled.get(norm(state) + "|" + norm(district));
        if (known != null) return Optional.of(known);
        if (!enabled) return Optional.empty();
        String key = norm(district) + "|" + norm(state);
        Optional<double[]> cached = cache.get(key);
        if (cached != null) return cached;
        try {
            Optional<double[]> found = lookup(district.trim(), state);
            cache.put(key, found); // a definitive "not found" is cached too
            return found;
        } catch (Exception e) {
            log.warn("Geocoding failed for '{}', '{}': {}", district, state, e.toString());
            return Optional.empty(); // transient: don't cache
        }
    }

    /** Bundled districts of {@code state} nearest to the point, nearest first, excluding {@code except}. */
    public List<Map.Entry<String, Double>> nearestDistricts(String state, double[] from, String except, int limit) {
        String st = norm(state);
        String skip = norm(except);
        return seats.stream()
                .filter(x -> norm(x.state()).equals(st) && !norm(x.district()).equals(skip))
                .map(x -> Map.entry(x.district(), com.agrisaathi.util.GeoUtil.haversineKm(from[0], from[1], x.lat(), x.lng())))
                .sorted(Map.Entry.comparingByValue())
                .limit(limit)
                .toList();
    }

    /** Looks up many districts of one state in parallel. Keys of the result are the input names. */
    public Map<String, double[]> locateAll(Collection<String> districts, String state) {
        Map<String, Future<Optional<double[]>>> futures = new LinkedHashMap<>();
        for (String d : new LinkedHashSet<>(districts)) {
            futures.put(d, pool.submit(() -> locate(d, state)));
        }
        Map<String, double[]> out = new HashMap<>();
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(12);
        for (var e : futures.entrySet()) {
            try {
                long left = Math.max(1, deadline - System.nanoTime());
                e.getValue().get(left, TimeUnit.NANOSECONDS).ifPresent(p -> out.put(e.getKey(), p));
            } catch (Exception ex) {
                e.getValue().cancel(true);
            }
        }
        return out;
    }

    private Optional<double[]> lookup(String name, String state) {
        JsonNode body = client.get().uri(u -> u.path("/search")
                        .queryParam("name", name)
                        .queryParam("count", 20)
                        .queryParam("language", "en")
                        .queryParam("format", "json")
                        .queryParam("countryCode", "IN").build())
                .retrieve().body(JsonNode.class);
        JsonNode results = body == null ? null : body.path("results");
        if (results == null || !results.isArray()) return Optional.empty();

        boolean hasState = state != null && !state.isBlank();
        String want = norm(name);
        JsonNode strict = null;   // right state AND the place's district is the one we asked for
        JsonNode seat = null;     // right state, same name, tagged as an administrative seat (PPLA*)
        for (JsonNode r : results) {
            if (hasState && !norm(r.path("admin1").asText("")).equals(norm(state))) continue;
            boolean isSeat = r.path("feature_code").asText("").startsWith("PPLA");
            boolean districtMatches = norm(r.path("admin2").asText("")).equals(want);
            boolean nameMatches = norm(r.path("name").asText("")).equals(want);
            if (districtMatches && (isSeat || nameMatches) && (strict == null || isSeat)) strict = r;
            if (nameMatches && isSeat && seat == null) seat = r;
        }
        // Deliberately NO "first result" fallback: many Indian village names repeat inside one state
        // (a village called Khandwa or Solan exists in UP), and guessing put markets in the wrong place.
        JsonNode best = strict != null ? strict : seat;
        if (best == null || !best.path("latitude").isNumber() || !best.path("longitude").isNumber()) return Optional.empty();
        return Optional.of(new double[]{best.path("latitude").asDouble(), best.path("longitude").asDouble()});
    }

    private static String norm(String s) {
        return s == null ? "" : com.agrisaathi.util.GeoUtil.asciiFold(s).toLowerCase(Locale.ROOT).replaceAll("\\(.*?\\)", "").replaceAll("[^a-z0-9]", "");
    }
}
