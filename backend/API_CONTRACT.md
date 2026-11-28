# AgriSaathi API Contract

Base URL: `http://localhost:8081/api` (configurable via `VITE_API_BASE_URL` on
the frontend, `SERVER_PORT`/context path on the backend).

All authenticated endpoints require `Authorization: Bearer <token>`, issued
by `/auth/register` or `/auth/login`. The token's subject is the user's
phone number.

A missing, invalid or expired token returns `401` (same JSON shape); the frontend then
sends the user back to the login page. Data tied to a user (land, notifications, alerts)
is always resolved from the token, never from an id in the request: another user's
`landId` returns `404`.

All errors return this shape (see `GlobalExceptionHandler`):
```json
{"timestamp":"2026-09-15T10:00:00Z","status":404,"error":"Not Found","message":"...","path":"/api/..."}
```

---

## Auth

### POST /auth/register
Public. Frontend: `authService.register(phone, password, name)`

Request:
```json
{"name":"Ramesh Kumar","phone":"9876543210","password":"test1234"}
```
Response `201`:
```json
{"token":"<jwt>","phone":"9876543210","name":"Ramesh Kumar","profile":null}
```
Errors: `409` phone already registered · `400` validation (blank name, short password)

### POST /auth/login
Public. Frontend: `authService.login(phone, password)`

Request: `{"phone":"9876543210","password":"test1234"}`
Response `200`: same shape as register; `profile` is a full `UserResponse` if
onboarding is complete, else `null`.
Errors: `401` invalid phone/password

---

## Users

### GET /users/me
Auth required. Frontend: `userService.getCurrentUser()`

Response `200` (`UserResponse` — flattened User + LandProfile):
```json
{
  "id":"...", "name":"Ramesh Kumar", "phone":"9876543210",
  "language":"en", "incomeBand":"1-3 LPA", "landId":"...",
  "location":{"state":"Uttar Pradesh","district":"Bareilly","city":"Bareilly"},
  "landAcres":2.0, "landAreaRaw":"2", "landUnit":"acre",
  "soilType":"Loamy", "waterLevel":"good", "irrigationSource":"Borewell",
  "pastCrops":["Wheat","Mustard"], "createdAt":"..."
}
```
`landId`/`location`/etc are `null` until the user completes onboarding.

### POST /users
Auth required. Frontend: `userService.createOrUpdateProfile(profile)`.
Upsert — creates the land profile on first call, updates it after.

Request:
```json
{
  "name":"Ramesh Kumar",
  "location":{"state":"Uttar Pradesh","district":"Bareilly","city":"Bareilly"},
  "landAcres":2.0, "landAreaRaw":"2", "landUnit":"acre",
  "soilType":"Loamy", "waterLevel":"good", "irrigationSource":"Borewell",
  "pastCrops":["Wheat","Mustard"], "language":"en", "incomeBand":"1-3 LPA"
}
```
Response `200`: `UserResponse` (see above), now including the new/updated `landId`.
Errors: `400` validation (missing name/location)

---

## Crop Recommendations

### GET /crops/recommendations?landId={landId}
Auth not required (landId is the effective key). Frontend:
`cropService.getCropRecommendations(profile)` → sends `profile.landId`.

Response `200`: array of 5 `CropRecommendationResponse`, ranked:
```json
[{
  "id":"wheat","name":"Wheat","emoji":"🌾","season":"Rabi (Oct-Mar)",
  "durationDays":[120,140],"rank":1,"badge":"Best Overall",
  "matchLabel":{"label":"Excellent Match","emoji":"⭐"},
  "waterLabel":{"label":"Medium","dots":"💧💧"},
  "riskLabelInfo":{"label":"Low Risk","dot":"🟢"},
  "profitInfo":{"label":"High Profit Potential","emoji":"💰💰💰",
    "yieldQtl":36.0,"revenue":77400.0,"cost":42000.0,"profit":35400.0,"profitPerAcre":17700.0},
  "why":"Your soil is a strong match for wheat, and your water availability comfortably covers its needs.",
  "isPopularInRegion":true,
  "advantages":["...","..."], "risks":["...","..."],
  "varieties":[{"name":"HD-3086","duration":"135-140 days","yield":"High","climate":"...","resistance":"Rust resistant"}]
}, ...]
```
Errors: `404` land profile not found

Each call also overwrites the `crop_recommendations` snapshot rows for that land.

### GET /crops/zone-info?landId={landId}
Frontend: `cropService.getZoneInfo(profile)`
Response `200`: `{"soilType":"Loamy","season":"Rabi (Oct-Mar)","agroClimaticZone":"Upper Gangetic Plains"}`
Errors: `404` land profile not found

---

## Mandi Prices

### GET /mandi/prices?crop={crop}&district={district}&state={state}&lat={lat}&lng={lng}
state, lat, lng optional. Live feed: all markets of the state for the commodity, ranked by approximate distance
(farmer position -> market district seat); `distanceKm` is approximate.
Frontend: `mandiService.getMandiPrices(crop, district)`
Response `200`: array, nearest first — `[]` (not fabricated data) if the
district isn't in our data yet:
```json
[{"mandiName":"Bareilly Mandi Samiti","district":"Bareilly","distanceKm":6.0,"priceQtl":2150.0,"changePct":2.1}]
```
Errors: `400` missing crop/district

### GET /mandi/board?district=&state=&lat=&lng=
Everything AGMARKNET reported for the district today (all markets, all commodities). If the district reported nothing,
the nearest districts are tried and `exact` is false. `checked` lists the districts looked at; `note` explains the result.

### GET /mandi/history?crop=&district=&state=&days=
Day-by-day average modal price for the crop in the district, from the app's own saved snapshots (the feed itself only
serves today). `points` is empty until prices have been saved; `note` explains. Prices from /mandi/prices may carry
`daysOld` > 0 meaning "last saved price, that many days old, not today's".

### GET /mandi/state-average?crop=&state=
Simple average of today's prices for the crop across the state's reporting markets (lowest, highest, market count).
It is a fallback for areas with no price; it is not a yearly average.

### GET /crops/reference
Reference yield/cost per acre for every crop: `[{"name","emoji","baseYieldQtlPerAcre","costPerAcre","referencePriceQtl"}]`.

### POST /mandi/alerts
Frontend: `mandiService.subscribeToPriceAlert(userId, crop, thresholdPct)`
Request: `{"crop":"Wheat","thresholdPct":3}` (a `userId` field is accepted but ignored: the subscriber is the logged-in user)
Response `200` empty body. Currently a no-op (no SMS/push integration exists).

---

## Seeds

### GET /seeds?crop={crop}
Frontend: `seedService.getSeedRecommendations(crop)` — **not currently called
by any live screen** (SeedAdvisor.jsx uses `varieties` embedded in the crop
recommendation response instead). Implemented for schema completeness.

Response `200`: `[{"crop":"Wheat","variety":"HD-3086","note":"...","certificationNo":"...","vendorRef":"..."}]`

---

## Diversification

### GET /diversification/options?landAcres=&incomeBand=&waterLevel=&irrigationSource=&state=&district=&soilType=
All optional. Response adds per-farmer fields: estMonthlyIncomeMin/Max, unitsLabel, capitalRequired, paybackMonths,
fitScore, fitLabel (STRONG/POSSIBLE/WEAK), reasons[], startAdvice. Figures are indicative planning assumptions.
Frontend: `diversificationService.getDiversificationOptions(profile)`

Response `200`: ranked catalog (land-size and income-band aware):
```json
[{"id":"...","type":"Poultry layer unit","estMonthlyIncome":8000.0,"estLongTerm":null,"icon":"egg","notes":"..."}]
```

---

## Weather & Notifications

### GET /weather?lat={lat}&lng={lng}
Frontend: `weatherService.getWeather(lat, lng)`
**Placeholder** — no real weather API is connected. Returns a calendar-based
sowing-window heuristic only; `tempC`/`condition` are not real forecasts.
```json
{"location":"Lat 28.367, Lng 79.43","tempC":null,"condition":"Forecast unavailable (no live weather API connected yet)","sowingWindow":{"active":true,"message":"Rabi sowing window is approaching for your zone"}}
```

### GET /notifications
Frontend: `weatherService.getNotifications()` - the logged-in user's notifications (a `userId` param is ignored)
Response `200`: `[{"id":"...","type":"price_alert","message":"...","createdAt":"...","read":false}]`

---

## Health

### GET /health
Public, no DB dependency. `{"status":"UP","service":"agrisaathi-backend","timestamp":"..."}`

---

## Demo credentials (seeded on first startup against an empty DB)
Phone: `9999999999` · Password: `demo1234` — already has a complete profile
(Bareilly, 2 acres, Loamy soil) so recommendations work immediately.
