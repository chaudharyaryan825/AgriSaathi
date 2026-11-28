package com.agrisaathi.service.impl;

import com.agrisaathi.dto.MandiPriceResponse;
import com.agrisaathi.dto.MarketBoardResponse;
import com.agrisaathi.dto.PriceHistoryResponse;
import com.agrisaathi.dto.StateAverageResponse;
import com.agrisaathi.entity.MandiPriceHistory;
import com.agrisaathi.repository.MandiPriceHistoryRepository;
import com.agrisaathi.entity.MandiPrice;
import com.agrisaathi.repository.MandiPriceRepository;
import com.agrisaathi.service.GeocodingService;
import com.agrisaathi.service.MandiService;
import com.agrisaathi.util.GeoUtil;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
public class MandiServiceImpl implements MandiService {

    private static final Logger log = LoggerFactory.getLogger(MandiServiceImpl.class);
    private static final DateTimeFormatter ARRIVAL_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final String LIVE_SOURCE = "AGMARKNET / data.gov.in";

    /**
     * Our crop names -> commodity names used by the AGMARKNET dataset. The dataset only
     * matches exact strings, so "Gram (Chana)" etc. return nothing unless translated.
     * Verify against the dataset if a crop still returns empty (see logs). An empty list
     * means "not traded in mandis" (skip the live call).
     */
    private static final Map<String, List<String>> COMMODITY_ALIASES = Map.ofEntries(
            Map.entry("wheat", List.of("Wheat")),
            Map.entry("mustard", List.of("Mustard")),
            Map.entry("gram (chana)", List.of("Bengal Gram(Gram)(Whole)", "Gram Raw(Chholia)")),
            Map.entry("potato", List.of("Potato")),
            Map.entry("bajra (pearl millet)", List.of("Bajra(Pearl Millet/Cumbu)")),
            Map.entry("rice (paddy)", List.of("Paddy(Dhan)(Common)", "Rice")),
            Map.entry("maize", List.of("Maize")),
            Map.entry("lentil (masoor)", List.of("Lentil (Masur)(Whole)", "Masur Dal")),
            Map.entry("field pea", List.of("Peas(Dry)", "Peas Wet")),
            Map.entry("onion", List.of("Onion")),
            Map.entry("tomato", List.of("Tomato")),
            Map.entry("sugarcane", List.of("Sugarcane"))
    );

    private static final int PAGE_SIZE = 500;
    private static final int MAX_PAGES = 30;
    private static final int DISTRICT_MAX_PAGES = 20;
    private static final int MAX_RESULTS = 8;
    /** If saved coordinates are further than this from the saved district, the district wins (stale GPS). */
    private static final double COORD_DISTRICT_MISMATCH_KM = 250;

    private static final long CACHE_MS = 10 * 60 * 1000L;
    private record Cached(long at, List<JsonNode> rows) {}
    private final java.util.concurrent.ConcurrentHashMap<String, Cached> cache = new java.util.concurrent.ConcurrentHashMap<>();

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final int SNAPSHOT_MAX_PAGES = 150;

    private final MandiPriceRepository repository;
    private final MandiPriceHistoryRepository history;
    private final GeocodingService geo;
    private final RestClient client;

    @Value("${app.mandi.data-gov-api-key:}")
    private String apiKey;

    @Value("${app.mandi.history-days:10}")
    private int historyDays;

    @Value("${app.mandi.resource-id:}")
    private String resourceId;

    public MandiServiceImpl(MandiPriceRepository repository, MandiPriceHistoryRepository history, GeocodingService geo,
                            @Value("${app.mandi.base-url:https://api.data.gov.in/resource}") String baseUrl) {
        this.repository = repository;
        this.history = history;
        this.geo = geo;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);
        this.client = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    @PostConstruct
    void logConfig() {
        if (!liveConfigured()) {
            log.warn("Mandi live feed DISABLED: app.mandi.data-gov-api-key is empty or a placeholder. "
                    + "Only the seeded local mandi_prices table will be used. "
                    + "Set DATA_GOV_IN_API_KEY (env var or backend/.env).");
        } else {
            log.info("Mandi live feed enabled (resource {}).", resourceId);
        }
    }

    private boolean liveConfigured() {
        if (apiKey == null || apiKey.isBlank() || resourceId == null || resourceId.isBlank()) return false;
        String k = apiKey.toLowerCase();
        return !(k.contains("obtain_from") || k.contains("replace") || k.contains("your"));
    }

    @Override
    public List<MandiPriceResponse> getPrices(String crop, String district, String state, Double lat, Double lng) {
        double[] origin = resolveOrigin(district, state, lat, lng);
        List<MandiPriceResponse> live = liveConfigured() ? fetchLive(crop, district, state, origin) : List.of();
        List<MandiPriceResponse> base = live.isEmpty() ? fromLocalDb(crop, district, state, origin) : live;

        // If the farmer's own district has no price for this crop today, put its last saved prices first
        // (clearly marked with their age) ahead of markets that are further away.
        boolean ownDistrictToday = base.stream().anyMatch(r -> r.district() != null && district != null
                && r.district().equalsIgnoreCase(district.trim()) && (r.daysOld() == null || r.daysOld() == 0));
        List<MandiPriceResponse> old = ownDistrictToday ? List.of() : recentHistory(crop, district, state);
        if (old.isEmpty()) return base;
        List<MandiPriceResponse> out = new ArrayList<>(old);
        out.addAll(base);
        return out;
    }

    /** Farmer's position: saved coordinates if they agree with the saved district, else the district's seat. */
    private double[] resolveOrigin(String district, String state, Double lat, Double lng) {
        Optional<double[]> districtPoint = geo.locate(district, state);
        if (GeoUtil.validCoords(lat, lng)) {
            if (districtPoint.isEmpty()
                    || GeoUtil.haversineKm(lat, lng, districtPoint.get()[0], districtPoint.get()[1]) <= COORD_DISTRICT_MISMATCH_KM) {
                return new double[]{lat, lng};
            }
            log.info("Ignoring saved coordinates ({}, {}): far from district '{}'.", lat, lng, district);
        }
        return districtPoint.orElse(null);
    }

    // ---------------------------------------------------------------- live feed

    private List<MandiPriceResponse> fetchLive(String crop, String district, String state, double[] origin) {
        List<String> commodities = COMMODITY_ALIASES.getOrDefault(
                crop == null ? "" : crop.trim().toLowerCase(),
                crop == null || crop.isBlank() ? List.of() : List.of(crop.trim()));

        for (String commodity : commodities) {
            List<Agg> markets = aggregate(queryAll(commodity, state));
            if (markets.isEmpty()) continue;
            List<MandiPriceResponse> ranked = rankByDistance(markets, district, state, origin);
            if (!ranked.isEmpty()) return ranked;
        }
        log.info("Mandi live feed returned no rows for crop='{}' district='{}' state='{}' (tried {}); using local data.",
                crop, district, state, commodities);
        return List.of();
    }

    /**
     * All of the commodity's rows for the state (paged). The AGMARKNET resource filters states on the
     * "state.keyword" field; if that returns nothing we try plain "state". Whatever the API does, rows are
     * then checked against the requested state so another state's markets can never leak into the list.
     */
    private List<JsonNode> queryAll(String commodity, String state) {
        String ck = commodity + "|" + normState(state);
        Cached hit = cache.get(ck);
        if (hit != null && System.currentTimeMillis() - hit.at() < CACHE_MS) return hit.rows();
        List<JsonNode> rows = queryAllUncached(commodity, state);
        if (!rows.isEmpty()) cache.put(ck, new Cached(System.currentTimeMillis(), rows));
        return rows;
    }

    private List<JsonNode> queryAllUncached(String commodity, String state) {
        boolean hasState = state != null && !state.isBlank();
        List<JsonNode> all = hasState ? pageThrough(commodity, state, "state.keyword") : pageThrough(commodity, null, null);
        if (hasState && all.isEmpty()) all = pageThrough(commodity, state, "state");
        if (!hasState) return all;
        String want = normState(state);
        List<JsonNode> kept = all.stream().filter(r -> normState(text(r, "state")).equals(want)).toList();
        if (kept.size() != all.size()) {
            log.warn("Mandi API ignored the state filter ({} of {} rows were from other states); filtered locally.",
                    all.size() - kept.size(), all.size());
        }
        return kept;
    }

    private List<JsonNode> pageThrough(String commodity, String state, String stateField) {
        return fetchAll(commodity, null, state, stateField, MAX_PAGES);
    }

    private List<JsonNode> pageThrough(String commodity, String state, String stateField, int maxPages) {
        return fetchAll(commodity, null, state, stateField, maxPages);
    }

    /**
     * Pages through the feed. The next offset is "rows actually received so far" and the loop ends when the feed's own
     * "total" is reached, so it still works if the feed returns fewer rows per call than we asked for
     * (a short page does NOT mean "last page").
     */
    private List<JsonNode> fetchAll(String commodity, String district, String state, String stateField, int maxPages) {
        List<JsonNode> all = new ArrayList<>();
        int offset = 0;
        int total = -1;
        int perCall = 0;
        for (int page = 0; page < maxPages; page++) {
            JsonNode body = queryBody(commodity, district, state, stateField, offset);
            if (body == null) break;
            JsonNode records = body.path("records");
            if (!records.isArray() || records.size() == 0) break;
            records.forEach(all::add);
            if (page == 0) perCall = records.size();
            if (body.path("total").isNumber()) total = body.path("total").asInt();
            offset += records.size();
            if (total >= 0 && offset >= total) break;
            if (total < 0 && records.size() < PAGE_SIZE) break; // total unknown: fall back to "short page = last page"
        }
        log.info("Mandi API fetched {} rows (feed total {}, {} per call) for commodity='{}' district='{}' state='{}' ({})",
                all.size(), total, perCall, commodity, district, state, stateField);
        if (total >= 0 && all.size() < total) {
            log.warn("Mandi API: only {} of {} rows were fetched (page cap reached). Results may be incomplete.", all.size(), total);
        }
        return all;
    }

    private static String normState(String s) {
        // AGMARKNET spells some states differently (e.g. "Uttrakhand"); compare on letters only.
        return s == null ? "" : s.toLowerCase(java.util.Locale.ROOT).replaceAll("[^a-z]", "");
    }

    private JsonNode queryBody(String commodity, String district, String state, String stateField, int offset) {
        try {
            return client.get()
                    .uri(uri -> {
                        var b = uri.path("/{resource}")
                                .queryParam("api-key", apiKey)
                                .queryParam("format", "json")
                                .queryParam("limit", PAGE_SIZE)
                                .queryParam("offset", offset);
                        if (commodity != null) b = b.queryParam("filters[commodity]", commodity);
                        if (district != null) b = b.queryParam("filters[district]", district);
                        if (state != null && !state.isBlank()) b = b.queryParam("filters[" + stateField + "]", state);
                        return b.build(resourceId);
                    })
                    .retrieve()
                    .body(JsonNode.class);
        } catch (RestClientResponseException e) {
            log.error("Mandi API HTTP {} for commodity='{}' district='{}' state='{}': {}",
                    e.getStatusCode(), commodity, district, state, e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Mandi API call failed for commodity='{}' district='{}' state='{}': {}", commodity, district, state, redact(e));
        }
        return null;
    }

    /** Exception messages contain the full request URL, including the api-key: never log it. */
    private static String redact(Throwable e) {
        String m = e.getClass().getSimpleName() + ": " + e.getMessage();
        return m.replaceAll("(?i)api-key=[^&\\s\"')]+", "api-key=***");
    }

    private record Agg(String market, String district, LocalDate date, String rawDate,
                       List<Double> modal, List<Double> min, List<Double> max) {}

    /** One entry per market (latest date, averaged across varieties) so the UI doesn't get duplicates. */
    private List<Agg> aggregate(List<JsonNode> records) {
        Map<String, Agg> byMarket = new LinkedHashMap<>();
        for (JsonNode r : records) {
            double modal = parse(r, "modal_price");
            if (modal <= 0) continue;
            String market = text(r, "market");
            String dist = text(r, "district");
            String raw = text(r, "arrival_date");
            LocalDate date = parseDate(raw);
            String key = market + "|" + dist;

            Agg cur = byMarket.get(key);
            if (cur == null || (date != null && (cur.date() == null || date.isAfter(cur.date())))) {
                cur = new Agg(market, dist, date, raw, new ArrayList<>(), new ArrayList<>(), new ArrayList<>());
                byMarket.put(key, cur);
            }
            if (java.util.Objects.equals(cur.date(), date)) {
                cur.modal().add(modal);
                cur.min().add(parse(r, "min_price"));
                cur.max().add(parse(r, "max_price"));
            }
        }
        return new ArrayList<>(byMarket.values());
    }

    /**
     * Nearest first. Distance = farmer's position to the market's district seat (approximate).
     * If we cannot place the farmer or a district, those markets sort after located ones, and
     * markets in the farmer's own district are always treated as nearest.
     */
    private List<MandiPriceResponse> rankByDistance(List<Agg> markets, String district, String state, double[] origin) {
        Map<String, double[]> coords = origin == null ? Map.of()
                : geo.locateAll(markets.stream().map(Agg::district).filter(d -> d != null && !d.isBlank()).toList(), state);

        record Ranked(Agg agg, Double km, double sortKey) {}
        List<Ranked> ranked = new ArrayList<>();
        for (Agg a : markets) {
            boolean sameDistrict = district != null && a.district().equalsIgnoreCase(district.trim());
            double[] p = coords.get(a.district());
            Double km = (origin != null && p != null)
                    ? (double) Math.round(GeoUtil.haversineKm(origin[0], origin[1], p[0], p[1])) : null;
            double sortKey = sameDistrict ? (km != null ? Math.min(km, 0.5) : 0) : (km != null ? km + 1 : 1e9);
            ranked.add(new Ranked(a, km, sortKey));
        }
        log.info("Mandi ranking for district='{}' state='{}' origin={}: {} markets in {} districts, {} districts located; nearest: {}",
                district, state, origin == null ? "unknown" : origin[0] + "," + origin[1], markets.size(),
                markets.stream().map(Agg::district).distinct().count(), coords.size(),
                ranked.stream().sorted(java.util.Comparator.comparingDouble(Ranked::sortKey)).limit(5)
                        .map(r -> r.agg().market() + " (" + r.agg().district() + ", " + r.km() + " km)").toList());
        String src = origin == null
                ? LIVE_SOURCE + " (your location could not be resolved; your district first, then A-Z)" : LIVE_SOURCE;

        long located = ranked.stream().filter(r -> r.sortKey() < 1e9).count();
        return ranked.stream()
                .filter(r -> origin == null || located < MAX_RESULTS || r.sortKey() < 1e9)
                .sorted(java.util.Comparator.<Ranked>comparingDouble(Ranked::sortKey)
                        .thenComparing(r -> r.agg().market(), String.CASE_INSENSITIVE_ORDER))
                .limit(MAX_RESULTS)
                .map(r -> new MandiPriceResponse(r.agg().market(), r.agg().district(), r.km(),
                        avg(r.agg().modal()), null, avg(r.agg().min()), avg(r.agg().max()), r.agg().rawDate(), src, null))
                .toList();
    }

    // ---------------------------------------------------------------- local fallback

    private List<MandiPriceResponse> fromLocalDb(String crop, String district, String state, double[] origin) {
        List<MandiPrice> exact =
                repository.findByCropIgnoreCaseAndDistrictIgnoreCaseOrderByDistanceKmAsc(crop, district);
        if (!exact.isEmpty()) return exact.stream().map(m -> local(m, m.getDistanceKm(), "Local database (not live)")).toList();
        if (origin == null) return List.of();

        // No seeded row for this district: show the nearest seeded markets, clearly labelled and with distance.
        List<MandiPrice> all = repository.findByCropIgnoreCase(crop);
        Map<String, double[]> coords = geo.locateAll(all.stream().map(MandiPrice::getDistrict).filter(d -> d != null).toList(), state);
        return all.stream()
                .filter(m -> coords.containsKey(m.getDistrict()))
                .map(m -> Map.entry(m, GeoUtil.haversineKm(origin[0], origin[1], coords.get(m.getDistrict())[0], coords.get(m.getDistrict())[1])))
                .filter(e -> e.getValue() <= 300)
                .sorted(Map.Entry.comparingByValue())
                .limit(MAX_RESULTS)
                .map(e -> local(e.getKey(), (double) Math.round(e.getValue()), "Local database (not live) - nearest available"))
                .toList();
    }

    private static MandiPriceResponse local(MandiPrice m, Double km, String source) {
        return new MandiPriceResponse(m.getMandiName(), m.getDistrict(), km, m.getPriceQtl(), m.getChangePct(), null, null,
                m.getPriceDate() == null ? null : m.getPriceDate().toString(), source, null);
    }

    // ---------------------------------------------------------------- district board

    private static final int BOARD_NEIGHBOURS = 6;

    @Override
    public MarketBoardResponse getBoard(String district, String state, Double lat, Double lng) {
        List<String> checked = new ArrayList<>();
        checked.add(district);

        if (!liveConfigured()) {
            MarketBoardResponse saved = historyBoard(district, state, checked);
            if (saved != null) return saved;
            return new MarketBoardResponse(district, district, null, false, false, null, "none",
                    "The live market feed is not configured on this server (DATA_GOV_IN_API_KEY is missing).",
                    checked, List.of());
        }

        // 1) the farmer's own district, today
        List<JsonNode> own = districtRows(district, state);
        if (!own.isEmpty()) {
            safeSave(own);
            return new MarketBoardResponse(district, district, null, true, false, null, LIVE_SOURCE, null, checked, toBoard(own));
        }

        // 2) the farmer's own district, last saved prices (better than showing a far-away market)
        MarketBoardResponse saved = historyBoard(district, state, checked);
        if (saved != null) return saved;

        // 3) the nearest districts that did report today
        double[] origin = resolveOrigin(district, state, lat, lng);
        if (origin != null) {
            for (var c : geo.nearestDistricts(state, origin, district, BOARD_NEIGHBOURS)) {
                checked.add(c.getKey());
                List<JsonNode> rows = districtRows(c.getKey(), state);
                if (rows.isEmpty()) continue;
                safeSave(rows);
                Double km = (double) Math.round(c.getValue());
                String note = "No market in " + district + " reported prices today, and none were saved in the last "
                        + historyDays + " days. Showing " + c.getKey() + " (~" + km.intValue() + " km away), the nearest district that did.";
                return new MarketBoardResponse(district, c.getKey(), km, false, false, null, LIVE_SOURCE, note, checked, toBoard(rows));
            }
        }
        return new MarketBoardResponse(district, district, null, false, false, null, LIVE_SOURCE,
                "None of these districts reported prices today: " + String.join(", ", checked)
                        + ". AGMARKNET only lists markets that upload that day's arrivals.",
                checked, List.of());
    }

    // ---------------------------------------------------------------- saved history

    private List<MandiPriceHistory> historyRows(String district, String state, int days) {
        if (district == null || district.isBlank()) return List.of();
        LocalDate from = LocalDate.now(IST).minusDays(Math.max(1, days));
        boolean hasState = state != null && !state.isBlank();
        try {
            return hasState
                    ? history.findByStateIgnoreCaseAndDistrictIgnoreCaseAndArrivalDateGreaterThanEqual(state, district.trim(), from)
                    : history.findByDistrictIgnoreCaseAndArrivalDateGreaterThanEqual(district.trim(), from);
        } catch (Exception e) {
            log.warn("Could not read price history for '{}': {}", district, e.toString());
            return List.of();
        }
    }

    private static Set<String> commodityNames(String crop) {
        String key = crop == null ? "" : crop.trim().toLowerCase(java.util.Locale.ROOT);
        List<String> names = COMMODITY_ALIASES.getOrDefault(key, key.isEmpty() ? List.of() : List.of(crop.trim()));
        Set<String> out = new java.util.HashSet<>();
        names.forEach(n -> out.add(n.toLowerCase(java.util.Locale.ROOT)));
        return out;
    }

    /** Per market, the most recent saved price for the crop in this district (averaged across varieties). */
    private List<MandiPriceResponse> recentHistory(String crop, String district, String state) {
        Set<String> names = commodityNames(crop);
        if (names.isEmpty()) return List.of();
        List<MandiPriceHistory> rows = historyRows(district, state, historyDays).stream()
                .filter(r -> r.getCommodity() != null && names.contains(r.getCommodity().toLowerCase(java.util.Locale.ROOT))
                        && r.getModalPrice() != null && r.getModalPrice() > 0 && r.getArrivalDate() != null)
                .toList();
        if (rows.isEmpty()) return List.of();

        LocalDate today = LocalDate.now(IST);
        Map<String, List<MandiPriceHistory>> byMarket = new LinkedHashMap<>();
        rows.forEach(r -> byMarket.computeIfAbsent(r.getMarket(), k -> new ArrayList<>()).add(r));

        List<MandiPriceResponse> out = new ArrayList<>();
        byMarket.forEach((market, list) -> {
            LocalDate latest = list.stream().map(MandiPriceHistory::getArrivalDate).max(LocalDate::compareTo).orElse(null);
            List<MandiPriceHistory> day = list.stream().filter(r -> latest.equals(r.getArrivalDate())).toList();
            int daysOld = (int) ChronoUnit.DAYS.between(latest, today);
            out.add(new MandiPriceResponse(market, day.get(0).getDistrict(), null,
                    avg(day.stream().map(MandiPriceHistory::getModalPrice).toList()), null,
                    avg(day.stream().map(r -> r.getMinPrice() == null ? 0.0 : r.getMinPrice()).toList()),
                    avg(day.stream().map(r -> r.getMaxPrice() == null ? 0.0 : r.getMaxPrice()).toList()),
                    latest.format(ARRIVAL_FMT), "Saved history (last reported " + daysOld + " day(s) ago)", daysOld));
        });
        out.sort(java.util.Comparator.comparing(MandiPriceResponse::mandiName, String.CASE_INSENSITIVE_ORDER));
        return out;
    }

    /** A whole-district board built from saved rows, or null if nothing was saved in the window. */
    private MarketBoardResponse historyBoard(String district, String state, List<String> checked) {
        List<MandiPriceHistory> rows = historyRows(district, state, historyDays).stream()
                .filter(r -> r.getArrivalDate() != null && r.getModalPrice() != null && r.getModalPrice() > 0).toList();
        if (rows.isEmpty()) return null;
        LocalDate today = LocalDate.now(IST);
        Map<String, List<MandiPriceHistory>> byMarket = new LinkedHashMap<>();
        rows.forEach(r -> byMarket.computeIfAbsent(r.getMarket(), k -> new ArrayList<>()).add(r));

        List<MarketBoardResponse.Market> markets = new ArrayList<>();
        LocalDate newest = null;
        for (var e : byMarket.entrySet()) {
            LocalDate latest = e.getValue().stream().map(MandiPriceHistory::getArrivalDate).max(LocalDate::compareTo).orElse(null);
            if (newest == null || latest.isAfter(newest)) newest = latest;
            List<MarketBoardResponse.Item> items = e.getValue().stream().filter(r -> latest.equals(r.getArrivalDate()))
                    .map(r -> new MarketBoardResponse.Item(r.getCommodity(), r.getVariety(), r.getMinPrice(), r.getMaxPrice(), r.getModalPrice()))
                    .sorted(java.util.Comparator.comparing(MarketBoardResponse.Item::commodity, String.CASE_INSENSITIVE_ORDER)).toList();
            markets.add(new MarketBoardResponse.Market(e.getKey(), latest.format(ARRIVAL_FMT), items));
        }
        markets.sort(java.util.Comparator.comparing(MarketBoardResponse.Market::name, String.CASE_INSENSITIVE_ORDER));
        int daysOld = (int) ChronoUnit.DAYS.between(newest, today);
        String note = "No market in " + district + " has reported prices today. These are the last prices saved for "
                + district + ", newest reported " + newest.format(ARRIVAL_FMT) + " (" + daysOld + " day(s) ago). They are not today's prices.";
        return new MarketBoardResponse(district, district, null, true, true, newest.format(ARRIVAL_FMT),
                "Saved history", note, checked, markets);
    }

    @Override
    public PriceHistoryResponse getHistory(String crop, String district, String state, Integer days) {
        int window = days == null ? historyDays : Math.max(2, Math.min(days, 30));
        Set<String> names = commodityNames(crop);
        List<MandiPriceHistory> rows = historyRows(district, state, window).stream()
                .filter(r -> r.getCommodity() != null && names.contains(r.getCommodity().toLowerCase(java.util.Locale.ROOT))
                        && r.getModalPrice() != null && r.getModalPrice() > 0 && r.getArrivalDate() != null).toList();
        Map<LocalDate, List<MandiPriceHistory>> byDay = new java.util.TreeMap<>();
        rows.forEach(r -> byDay.computeIfAbsent(r.getArrivalDate(), k -> new ArrayList<>()).add(r));
        List<PriceHistoryResponse.Point> points = new ArrayList<>();
        byDay.forEach((d, list) -> {
            var modal = list.stream().map(MandiPriceHistory::getModalPrice).toList();
            points.add(new PriceHistoryResponse.Point(d.toString(), avg(modal),
                    modal.stream().mapToDouble(Double::doubleValue).min().orElse(0),
                    modal.stream().mapToDouble(Double::doubleValue).max().orElse(0),
                    (int) list.stream().map(MandiPriceHistory::getMarket).distinct().count()));
        });
        String note = points.size() >= 2 ? null
                : points.isEmpty() ? "No prices for " + crop + " have been saved for " + district + " yet. History builds up as the app saves each day's prices."
                : "Only 1 day saved so far. A trend appears once at least 2 days are saved.";
        return new PriceHistoryResponse(district, crop, window, points, note);
    }

    @Override
    public StateAverageResponse getStateAverage(String crop, String state) {
        if (!liveConfigured()) {
            return new StateAverageResponse(state, crop, null, null, null, 0, null, "none", "The live market feed is not configured on this server.");
        }
        List<String> commodities = COMMODITY_ALIASES.getOrDefault(crop == null ? "" : crop.trim().toLowerCase(java.util.Locale.ROOT),
                crop == null || crop.isBlank() ? List.of() : List.of(crop.trim()));
        for (String commodity : commodities) {
            List<Agg> markets = aggregate(queryAll(commodity, state));
            if (markets.isEmpty()) continue;
            List<Double> prices = markets.stream().map(a -> avg(a.modal())).toList();
            LocalDate newest = markets.stream().map(Agg::date).filter(java.util.Objects::nonNull).max(LocalDate::compareTo).orElse(null);
            return new StateAverageResponse(state, crop, avg(prices),
                    prices.stream().mapToDouble(Double::doubleValue).min().orElse(0),
                    prices.stream().mapToDouble(Double::doubleValue).max().orElse(0),
                    markets.size(), newest == null ? null : newest.format(ARRIVAL_FMT), LIVE_SOURCE,
                    "Simple average of today's prices across the " + markets.size() + " market(s) in " + state + " that reported " + crop + ".");
        }
        return new StateAverageResponse(state, crop, null, null, null, 0, null, LIVE_SOURCE,
                "No market in " + state + " has reported " + crop + " today.");
    }

    // ---------------------------------------------------------------- saving snapshots

    private void safeSave(List<JsonNode> rows) {
        try { saveRows(rows); } catch (Exception e) { log.warn("Could not save price snapshot: {}", e.toString()); }
    }

    /** Saves rows that are not saved yet (same state, district, market, commodity, variety and arrival date). */
    private int saveRows(List<JsonNode> rows) {
        Map<String, List<JsonNode>> groups = new LinkedHashMap<>();
        for (JsonNode r : rows) {
            if (parse(r, "modal_price") <= 0 || parseDate(text(r, "arrival_date")) == null) continue;
            groups.computeIfAbsent(text(r, "state") + "|" + text(r, "district") + "|" + text(r, "arrival_date"), k -> new ArrayList<>()).add(r);
        }
        int saved = 0;
        for (List<JsonNode> g : groups.values()) {
            String state = text(g.get(0), "state");
            String district = text(g.get(0), "district");
            LocalDate date = parseDate(text(g.get(0), "arrival_date"));
            Set<String> have = new java.util.HashSet<>();
            history.findByStateIgnoreCaseAndDistrictIgnoreCaseAndArrivalDate(state, district, date)
                    .forEach(h -> have.add(keyOf(h.getMarket(), h.getCommodity(), h.getVariety())));
            List<MandiPriceHistory> fresh = new ArrayList<>();
            for (JsonNode r : g) {
                String key = keyOf(text(r, "market"), text(r, "commodity"), text(r, "variety"));
                if (!have.add(key)) continue;
                MandiPriceHistory h = new MandiPriceHistory();
                h.setState(state); h.setDistrict(district); h.setMarket(text(r, "market"));
                h.setCommodity(text(r, "commodity")); h.setVariety(text(r, "variety"));
                h.setMinPrice(parse(r, "min_price")); h.setMaxPrice(parse(r, "max_price")); h.setModalPrice(parse(r, "modal_price"));
                h.setArrivalDate(date); h.setCapturedAt(Instant.now());
                fresh.add(h);
            }
            if (!fresh.isEmpty()) { history.saveAll(fresh); saved += fresh.size(); }
        }
        return saved;
    }

    private static String keyOf(String market, String commodity, String variety) {
        return (market + "|" + commodity + "|" + variety).toLowerCase(java.util.Locale.ROOT);
    }

    @Override
    public int captureSnapshot(String state) {
        if (!liveConfigured() || state == null || state.isBlank()) return 0;
        List<JsonNode> rows = pageThrough(null, state, "state.keyword", SNAPSHOT_MAX_PAGES);
        if (rows.isEmpty()) rows = pageThrough(null, state, "state", SNAPSHOT_MAX_PAGES);
        String want = normState(state);
        List<JsonNode> kept = rows.stream().filter(r -> normState(text(r, "state")).equals(want)).toList();
        int saved = saveRows(kept);
        log.info("Mandi snapshot for '{}': {} rows fetched, {} new rows saved.", state, kept.size(), saved);
        return saved;
    }

    private List<JsonNode> districtRows(String district, String state) {
        String ck = "board|" + normState(district) + "|" + normState(state);
        Cached hit = cache.get(ck);
        if (hit != null && System.currentTimeMillis() - hit.at() < CACHE_MS) return hit.rows();
        boolean hasState = state != null && !state.isBlank();
        List<JsonNode> all = new ArrayList<>();
        for (String field : hasState ? new String[]{"state.keyword", "state"} : new String[]{null}) {
            all.addAll(fetchAll(null, district, hasState ? state : null, field, DISTRICT_MAX_PAGES));
            if (!all.isEmpty()) break;
        }
        String want = normState(state);
        List<JsonNode> kept = all.stream()
                .filter(r -> !hasState || normState(text(r, "state")).equals(want))
                .filter(r -> text(r, "district").equalsIgnoreCase(district.trim()))
                .toList();
        if (!kept.isEmpty()) cache.put(ck, new Cached(System.currentTimeMillis(), kept));
        return kept;
    }

    private List<MarketBoardResponse.Market> toBoard(List<JsonNode> rows) {
        Map<String, List<JsonNode>> byMarket = new LinkedHashMap<>();
        for (JsonNode r : rows) {
            if (parse(r, "modal_price") <= 0) continue;
            byMarket.computeIfAbsent(text(r, "market"), k -> new ArrayList<>()).add(r);
        }
        List<MarketBoardResponse.Market> out = new ArrayList<>();
        byMarket.forEach((market, list) -> {
            // keep only the most recent arrival date reported by this market
            LocalDate latest = list.stream().map(r -> parseDate(text(r, "arrival_date")))
                    .filter(java.util.Objects::nonNull).max(LocalDate::compareTo).orElse(null);
            List<MarketBoardResponse.Item> items = list.stream()
                    .filter(r -> latest == null || latest.equals(parseDate(text(r, "arrival_date"))))
                    .map(r -> new MarketBoardResponse.Item(text(r, "commodity"), text(r, "variety"),
                            parse(r, "min_price"), parse(r, "max_price"), parse(r, "modal_price")))
                    .sorted(java.util.Comparator.comparing(MarketBoardResponse.Item::commodity, String.CASE_INSENSITIVE_ORDER))
                    .toList();
            out.add(new MarketBoardResponse.Market(market, latest == null ? null : latest.format(ARRIVAL_FMT), items));
        });
        out.sort(java.util.Comparator.comparing(MarketBoardResponse.Market::name, String.CASE_INSENSITIVE_ORDER));
        return out;
    }

    @Override
    public void subscribeAlert(String phone, String crop, Integer thresholdPct) {
        // notification delivery not configured
    }

    // ---------------------------------------------------------------- helpers

    private static String text(JsonNode n, String k) {
        return n.path(k).asText("");
    }

    private static double parse(JsonNode n, String k) {
        try {
            return Double.parseDouble(n.path(k).asText("0").replace(",", ""));
        } catch (Exception e) {
            return 0;
        }
    }

    private static LocalDate parseDate(String s) {
        try {
            return LocalDate.parse(s, ARRIVAL_FMT);
        } catch (Exception e) {
            return null;
        }
    }

    private static double avg(List<Double> v) {
        return Math.round(v.stream().mapToDouble(Double::doubleValue).average().orElse(0));
    }
}
