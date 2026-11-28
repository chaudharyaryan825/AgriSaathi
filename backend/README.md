# AgriSaathi Backend

Spring Boot 3 + MySQL backend for the AgriSaathi frontend. See
`API_CONTRACT.md` for the full endpoint reference.

## Local setup

1. Have Java 21, Maven, and MySQL running locally (an empty database is fine
   — `ddl-auto=update` creates all tables on first run).
2. Either export env vars or edit `application.properties` defaults:
   ```
   DB_URL=jdbc:mysql://localhost:3306/agrisaathi?useSSL=false&serverTimezone=UTC&createDatabaseIfNotExist=true
   DB_USERNAME=root
   DB_PASSWORD=root
   JWT_SECRET=<long random secret, at least 64 characters>
   CORS_ORIGIN=http://localhost:5173
   ```
3. Run it:
   ```
   mvn spring-boot:run
   ```
4. Confirm: `curl http://localhost:8081/api/health`
5. Demo login is auto-seeded: phone `9999999999`, password `demo1234`,
   already has a complete Bareilly/Loamy profile.

## Run the tests

```
mvn test
```
Runs against in-memory H2 (`src/test/resources/application.properties`),
never touches your real MySQL.

## Connecting the frontend

No frontend code changes needed. In the frontend's `.env`:
```
VITE_API_BASE_URL=http://localhost:8081/api
VITE_USE_MOCKS=false
```
Then `npm run dev` as usual.

### Full integration checklist
1. MySQL running, backend started (`mvn spring-boot:run`) → `/api/health` is `UP`.
2. Frontend `.env` flipped as above, `npm run dev`.
3. Open the app → Signup (or log in with the demo account above).
4. Complete Onboarding → the profile POST should return a `landId`
   (check Network tab) → Dashboard/Crop Advisor should show 5 ranked crops.
5. Mandi tab should show real seeded mandis for Bareilly/Shahjahanpur/
   Rampur/Meerut/Jaipur/Ludhiana/Karnal/Indore — any other district
   returns an empty list (by design, not a bug) until more mandi rows are seeded.
6. Profile page edits should re-save via the same upsert endpoint.

If something doesn't match, check `API_CONTRACT.md` first — every field
name there was taken directly from the frontend's actual service code.

## Deploying live

**Backend (Railway or Render):**
1. Push this repo to GitHub.
2. Create a new Web Service from the repo — both platforms auto-detect
   Maven/Spring Boot and run `mvn spring-boot:run`-equivalent builds.
3. Add a managed MySQL add-on (both platforms offer one), or use
   PlanetScale's free tier.
4. Set environment variables in the platform's dashboard:
   `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (a long random
   string — do not reuse the dev default), `CORS_ORIGIN` (your deployed
   frontend's exact URL, set after step below).
5. Deploy — note the resulting backend URL (e.g. `https://agrisaathi-api.up.railway.app`).

**Frontend (Vercel or Netlify):**
1. Push the frontend repo to GitHub, import it on Vercel/Netlify.
2. Set environment variables in the platform's dashboard:
   `VITE_API_BASE_URL=https://<your-backend-url>/api`, `VITE_USE_MOCKS=false`.
3. Deploy — note the resulting frontend URL.
4. Go back to the backend's `CORS_ORIGIN` env var and set it to this exact
   frontend URL, then redeploy the backend so CORS allows it.

**Common pitfalls:**
- CORS errors after deploy almost always mean `CORS_ORIGIN` doesn't exactly
  match the deployed frontend URL (including `https://`, no trailing slash).
- 401s on every request usually mean `JWT_SECRET` differs between what
  issued the token and what's validating it (e.g. redeployed with a new
  random secret) — log in again after any `JWT_SECRET` change.
- If `ddl-auto=update` ever causes issues in production, switch to `validate`
  and run `schema.sql` manually once, then redeploy.


## Live data configuration

- Weather uses Open-Meteo forecast API; no API key is needed for non-commercial use.
- Crop recommendations are calculated on the GET request without writing snapshot rows; this avoids database integrity conflicts when the dashboard and crops page request recommendations repeatedly.
- Mandi prices use the AGMARKNET daily-price resource on data.gov.in. Set `DATA_GOV_IN_API_KEY` in the backend environment. The default resource ID is the AGMARKNET daily mandi price dataset (`9ef84268-d588-465a-a308-a864a43d0070`); override it with `DATA_GOV_IN_MANDI_RESOURCE_ID` if needed. Until configured, the API only returns matching rows already stored in MySQL and labels them `Local database (not live)`.
- North India location search uses Open-Meteo Geocoding and filters results to the configured northern states.
