# AgriSaathi: live deployment guide

Live website: https://agrisaathi-six.vercel.app
API health check: https://agrisaathi-api.onrender.com/api/health
Code: https://github.com/chaudharyaryan825/AgriSaathi

Everything runs on free plans.

| Part | Host | Built from |
|---|---|---|
| Website (React) | Vercel | `frontend/` |
| Mandi price relay | Vercel function, Mumbai region | `frontend/api/datagov.js` |
| API (Spring Boot, Java 21) | Render, free web service | `backend/Dockerfile` |
| Database (PostgreSQL) | Aiven, free plan | tables are created by the API on first start |

```
Browser ──> Vercel (website)
   ├──────> Render (API) ──> Aiven (PostgreSQL)
   │            └──> Vercel relay (Mumbai) ──> data.gov.in (mandi prices)
   └──────> Open-Meteo (weather; the API is only the backup)
```

Why there is a relay: data.gov.in refuses connections from many servers outside India, including
Render. The API therefore asks the relay, which runs in Mumbai (`"regions": ["bom1"]` in `vercel.json`).

Locally the app uses MySQL. The database is chosen by `DB_URL`, so the same code runs on both.

---

## Updating the live site

```
git add .
git status        # no .env file may be in this list
git commit -m "What changed"
git push
```

If auto-deploy is on, Render and Vercel both rebuild after a push to `main`. Check in each dashboard
that the latest deployment shows your newest commit. If not, start a deploy by hand from there.

---

## Setting it up from scratch

### Step 1. Test on the laptop

```
cd backend
mvn test
```

It must end with `BUILD SUCCESS`. Then run `run-backend.bat` and `run-frontend.bat` and click through
every page once.

### Step 2. Get a data.gov.in API key

Sign up at data.gov.in and generate a key from your account page. Without it the app works, but
shows no live mandi prices.

### Step 3. Database on Aiven

1. Create a **PostgreSQL** service on the **Free** plan.
2. Wait until it is running, then note the host, port, database name, user and password.
3. Build `DB_URL` from them. It must start with `jdbc:postgresql://` and must not contain the user or password:

```
jdbc:postgresql://HOST:PORT/DATABASE?sslmode=require
```

Do not paste Aiven's own `postgres://user:password@...` address into `DB_URL`; Spring Boot cannot use it.

### Step 4. API on Render

Create a **Web Service** from the GitHub repository:

| Setting | Value |
|---|---|
| Branch | `main` |
| Root Directory | `backend` |
| Language / Runtime | Docker |
| Instance type | Free |
| Health check path | `/api/health` |

Environment variables:

| Name | Value |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `PORT` | `8081` (the port the API listens on) |
| `DB_URL` | from step 3 |
| `DB_USERNAME` | Aiven user |
| `DB_PASSWORD` | Aiven password |
| `JWT_SECRET` | random text, at least 48 characters (command below) |
| `APP_DEMO_DATA` | `false` |
| `CORS_ORIGIN` | the website address, e.g. `https://agrisaathi-six.vercel.app` |
| `DATA_GOV_IN_API_KEY` | from step 2 |
| `DATA_GOV_IN_BASE_URL` | website address + `/api/datagov`, e.g. `https://agrisaathi-six.vercel.app/api/datagov` |

Optional: `DB_POOL_SIZE` (default 5), `MANDI_SNAPSHOT_STATES` (default `Uttar Pradesh,Bihar`), and
`JAVA_OPTS` (default `-XX:MaxRAMPercentage=70`; use a lower number if Render reports out of memory).

`CORS_ORIGIN` is one exact address: `https://`, no slash at the end.

To make a `JWT_SECRET` in Windows PowerShell:

```powershell
$b = New-Object byte[] 48
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
[Convert]::ToBase64String($b)
```

With the `prod` profile the API refuses to start if `JWT_SECRET` is weak, `DB_PASSWORD` is shorter
than 12 characters, or `APP_DEMO_DATA` is not `false`. The log says which one.

Wait for `Started AgriSaathiApplication` in the Render log.

### Step 5. Website on Vercel

Import the same GitHub repository:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

Environment variables:

| Name | Value |
|---|---|
| `VITE_API_BASE_URL` | API address + `/api`, e.g. `https://agrisaathi-api.onrender.com/api` |
| `VITE_USE_MOCKS` | `false` (if this is missing, the site shows sample data) |
| `VITE_CONTACT_EMAIL` | email shown on the privacy page |

These are built into the website, so **redeploy after changing one**. Never put a secret in a `VITE_`
variable: anyone can read it in the browser.

### Step 6. Connect the two

If Vercel gave a different address than the one used in step 4, correct `CORS_ORIGIN` and
`DATA_GOV_IN_BASE_URL` on Render and let it redeploy.

### Step 7. Check it

1. `/api/health` on the API address shows `"status":"UP"`.
2. `/api/health/outbound` shows which outside services the API can reach. The line
   `mandi (data.gov.in direct)` may fail on Render; that is why the relay exists. For
   `mandi (configured base url)`, a 401 or 403 is fine here: this test sends no API key, so it
   only shows that the relay answers.
3. Open the website on a phone using mobile data. Sign up, finish onboarding and open every page.
4. Refresh the browser on an inner page. It must not show a 404.
5. The Render log shows `Mandi API fetched ... rows`.

There is no demo login on the live site. Create a real account.

---

## Before a viva or demo

- **At least 5 minutes before:** open the website and log in. Render's free plan sleeps after 15 minutes without
  traffic, and the first request then takes about a minute or more.
- **The day before:** check in Aiven that the database is running. Aiven can power off a free database
  that is not being used; it emails first, and you can power it on again.
- Logging in is the real test. `/api/health` does not touch the database, so it can say `UP` while the
  database is off.
- **Backup plan:** on the laptop, start `run-backend.bat`, wait for `Started AgriSaathiApplication`,
  then run `run-demo.bat` for a temporary public link.

## Known limits of free hosting

- Mandi prices are saved when the API starts and at 7 pm and 11 pm. If the API is asleep at those times
  and nobody opens the site that day, that day is missing from the 10-day price trend.
- The first page after a quiet period is slow. This is the host waking up, not a bug.

## Backup

Keep a private copy (never in GitHub) of every environment variable on Render and Vercel.

To copy the database, install the PostgreSQL client tools and use Aiven's own service address:

```
pg_dump "postgres://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require" -f agrisaathi-backup.sql
```

The backup holds users' personal data. Do not upload it anywhere public.

## When something goes wrong

| Symptom | Likely cause and fix |
|---|---|
| First load is very slow | Render was asleep. Wait about a minute and try again |
| "Cannot reach the AgriSaathi server" | API asleep or down, wrong `VITE_API_BASE_URL`, or `CORS_ORIGIN` does not match the website address exactly |
| Health says `UP` but login fails with a server error | Database is powered off. Start it in Aiven |
| Render log says `Refusing to start` | Weak `JWT_SECRET`, short `DB_PASSWORD`, or `APP_DEMO_DATA` not `false` |
| Render log has a database connection error | Aiven is off, or `DB_URL` does not start with `jdbc:postgresql://` |
| Render does not detect a port | Set `PORT` to `8081` |
| Render reports out of memory | Set `JAVA_OPTS` to `-XX:MaxRAMPercentage=50` |
| No mandi prices | Check `DATA_GOV_IN_API_KEY` and `DATA_GOV_IN_BASE_URL`; the government feed may also have no data for that district today |
| Site shows sample data | `VITE_USE_MOCKS` is not `false`. Fix it and redeploy on Vercel |
| 404 when refreshing a page | `frontend/vercel.json` is missing, or Vercel's Root Directory is not `frontend` |

## Running on your own Linux server instead

`docker-compose.yml` runs the website, API and **MySQL** on one server with automatic HTTPS. It is not
used by the current live site. Copy `.env.example` to `.env`, fill it in, open ports 80 and 443, then run
`docker compose up -d --build`. `deploy/backup.sh` is for this setup only.
