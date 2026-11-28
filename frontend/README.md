# AgriSaathi Frontend

React + Vite + Tailwind v4 + i18next (EN/HI) + Axios + Recharts.

## Run
```
npm install
npm run dev
```

## Backend integration
All API calls live in `src/api/services/*`. Mock data is used by default.
To point at your real Spring Boot backend:

1. Edit `.env`: set `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL` to your gateway URL.
2. No other code changes needed — every service function already calls the
   matching REST endpoint (see comments above each function).

`schema.sql` has the matching MySQL tables for the backend team.
