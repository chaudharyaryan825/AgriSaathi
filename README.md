# AgriSaathi - full project (React frontend + Spring Boot backend + MySQL)

AgriSaathi/
  backend/    Spring Boot 3 API (port 8081), MySQL
  frontend/   React + Vite app (port 5173)
  run-backend.bat, run-frontend.bat

## Needs installed
Java 21+, Maven 3.9+, Node.js 22+, MySQL Server running on localhost:3306.

## Run (two terminals / two double-clicks)
1. Double-click run-backend.bat -> type your MySQL root password and (optionally) your data.gov.in API key.
   Wait for "Started AgriSaathiApplication". Check http://localhost:8081/api/health
   (The database "agrisaathi" and all tables are created automatically.)
2. Double-click run-frontend.bat -> open http://localhost:5173

## Run the backend tests (do this once after unzipping)
    cd backend
    mvn test
All tests should pass. Then build the frontend once to check it: `cd frontend && npm install && npm run build`.

## Going live
- Permanent hosting: GO-LIVE.md (Oracle Cloud free server, step by step).
- Quick public link for a demo/viva (runs on your laptop): run-backend.bat, then run-demo.bat. It prints a
  https://....trycloudflare.com link that works on any phone while your laptop stays on. Install once:
  `winget install --id Cloudflare.cloudflared`. The link changes every time you start it.

## First login
- Demo account (already has a full Bareilly profile): phone 9999999999 / password demo1234
- Or click "Create an account" and go through onboarding.

## Notes
- Backend port is 8081. The website calls /api and Vite forwards it there; if you change the port, run the frontend with API_TARGET=http://localhost:NEWPORT.
- Without a backend, set VITE_USE_MOCKS=true in frontend/.env for the offline demo.
- If your MySQL password contains & % ^ characters, set it in the terminal inside quotes
  or use the manual commands in backend/README.md.
- Details: backend/README.md and backend/API_CONTRACT.md.

## Data credits
backend/src/main/resources/district-centroids.json: district headquarters coordinates from GeoNames (https://www.geonames.org, CC BY 4.0).
Amethi, Ballia, Barabanki and Siddharthnagar are not in that file; they fall back to online geocoding (Open-Meteo).

## Verified reference data (update when it changes)
- frontend/src/data/msp.js: MSP from the Union Cabinet announcements (kharif 2026-27 on 13 May 2026; rabi 2027-28 on 30 Sep 2026).
- frontend/src/data/schemes.js: PM-KISAN, PMFBY, KCC, Soil Health Card, e-NAM summaries (checked 30 Oct 2026).
- Voice assistant: uses the browser's speech recognition (Chrome/Edge, needs internet). Answers are rule-based over the app's own data.

## Price history (last 10 days)
The government feed only serves the current day, so the backend saves prices itself into the `mandi_price_history` table:
at startup and at 19:00 and 23:00 IST for the states in `MANDI_SNAPSHOT_STATES` (default "Uttar Pradesh"), and whenever a
district's market board is opened. History therefore starts empty and fills one day at a time; the server must be running
(or started) on a day for that day to be saved. Window: `MANDI_HISTORY_DAYS` (default 10). Needs DATA_GOV_IN_API_KEY.

## Languages (English / Hindi)
- UI text: write it in English inside `t("...")` (from `useT()` in `src/i18n`) and add the Hindi to
  `frontend/src/i18n/locales/hi.json` with the same English text as the key. A missing Hindi entry shows English.
- Text that comes from the backend or the crop data (crop facts, labels, reasons, notes): show it with `td(...)` and
  add the Hindi to `frontend/src/i18n/data.js`. If you change an English string in `CropCatalog.java`,
  `DiversificationEngine.java`, `MandiServiceImpl.java` or `cropDatabase.js`, update `data.js` too.

## Voice assistant
- Works in Chrome and Edge (Android and desktop) and Safari. Firefox has no speech recognition, so only typing works there.
- The microphone works only on https pages (or http://localhost). Testing on a phone via http://192.168.x.x will
  block the mic; use the deployed https site.
- Spoken Hindi answers need a Hindi voice on the device (Android: Settings > Text-to-speech > Google > Hindi).
