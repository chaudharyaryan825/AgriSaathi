# AgriSaathi

A farm decision app for small farmers in western Uttar Pradesh. You enter your land once (district, soil, water, land size) and the app tells you which crops suit it, what they are selling for at nearby mandis today, and roughly what you would earn from them. It works in Hindi and English, and you can ask it questions by voice.

The idea came from farmland in the Bareilly region, where most decisions about what to sow are made on habit and word of mouth rather than on soil, water or current prices.

Live site: https://agrisaathi-six.vercel.app (the first load can take about a minute while the free server wakes up)

MCA major project (CA301P), KIET Group of Institutions.

## What it does

- Crop recommendations ranked for your soil, water availability, region and expected profit per acre
- Live mandi prices from the government's AGMARKNET feed (data.gov.in), nearest markets first, with transport cost taken off
- A price trend for the last 10 days, built by saving the daily feed
- Profit calculator: yield × price − cost, with MSP for comparison
- Seed varieties for each crop
- 7-day weather and farm advice (when to hold irrigation or spraying, frost and heat warnings)
- Alternative income options (dairy, goat rearing, beekeeping, mushrooms and others) sized to your land and income
- Government schemes in plain language: PM-KISAN, PMFBY, KCC, Soil Health Card, e-NAM
- Full Hindi interface and a voice assistant that answers questions like "गेहूं का भाव क्या है?"

## Tech

| Part | Used |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, i18next, Recharts |
| Backend | Spring Boot 3 (Java 21), Spring Security with JWT, JPA |
| Database | MySQL 8 locally, PostgreSQL on the live site |
| Data | AGMARKNET via data.gov.in, Open-Meteo (weather), GeoNames (district coordinates) |
| Deployment | Vercel (website), Render (API), Aiven (database) |

## Running it locally

You need Java 21, Maven, Node.js 22 and MySQL running on port 3306.

1. Run `run-backend.bat`. Enter your MySQL root password and, if you have one, a data.gov.in API key. The database and tables are created on first start. Wait for `Started AgriSaathiApplication`.
2. Run `run-frontend.bat` and open http://localhost:5173.

A demo account with a filled-in profile is created locally: phone `9999999999`, password `demo1234`.

To run the backend tests: `cd backend` then `mvn test`.

## Deploying

The website runs on Vercel, the API on Render and the database on Aiven, all on free plans. [GO-LIVE.md](GO-LIVE.md) has the full steps and settings. For a quick temporary link from your own laptop, run `run-backend.bat` and then `run-demo.bat`, which opens a Cloudflare tunnel.

## Folder layout

```
backend/     Spring Boot API
frontend/    React app
deploy/      backup script for the server
docker-compose.yml
```

API endpoints are listed in [backend/API_CONTRACT.md](backend/API_CONTRACT.md).

## Notes

- Mandi prices are what markets report to AGMARKNET, not guaranteed sale prices. Profit figures are estimates for planning.
- MSP values and scheme details are as announced up to October 2026 and need updating when the government revises them.
- The voice assistant needs Chrome, Edge or Safari, and the microphone only works on an https link.
