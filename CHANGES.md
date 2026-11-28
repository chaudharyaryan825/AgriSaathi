# v17 - weather no longer stuck at 0°

- Numbers on the dashboard (temperature, prices, land size) were drawn by counting up from 0. The count needs the
  browser's animation frames; in a background tab, battery saver, on a slow laptop or while the screen is switched
  to a projector those pause, and the temperature stayed at 0° until a reload. Numbers now show the real value
  immediately, animate only when they change, and snap to the final value even if frames never arrive.
- Weather reloaded (and briefly blanked) on every profile save, including a language switch. It now reloads only
  when the farm location changes.
- A failed weather request is retried once after 3 seconds, and again automatically when you return to the tab or
  the internet comes back. No manual reload needed.

# v16 - demo link
- run-demo.bat: public https link for a viva/demo through a Cloudflare tunnel; the website calls /api on its own
  address and Vite forwards it to the backend.

# v15 - full Hindi and a working voice assistant

## Hindi
- Only ~60 labels (menu, onboarding) were ever translated; every page body, button, message and all text coming
  from the backend was hard-coded English. Now every page is translated: Dashboard, Crops, Mandi (all 4 tabs),
  Seeds, Schemes, Profile, profile editor, Onboarding, Login, Sign-up, Privacy notice, error screens, charts.
- Text the backend sends (crop reasons, labels, advantages/risks, seed varieties, alternative-income options and
  their reasons, mandi notes, weather conditions, agro-climatic zones, common AGMARKNET commodity names, states and
  all districts in the pickers) is translated in the frontend by `src/i18n/data.js`, including the sentences the
  backend builds from parts. Market names from the live feed stay as reported.
- Scheme details (eligibility points, how to apply) have full Hindi versions.
- Dates and weekdays use Hindi formatting; `<html lang>` follows the language.
- **Bug fixed:** the chosen language was reset to English on every login/reload (the profile's saved language,
  English by default, overwrote it). The device's choice now wins, and changing language while logged in also
  saves it to the profile.

## Voice assistant
- Answered in English whenever the question was typed in Latin letters, even with the app in Hindi. It now answers
  in the app's language; Hinglish ("gehu ka bhav kya hai") also gets a Hindi answer.
- "What is the price today?" was read as a question about **rice** ("price" contains "rice"); "speak" matched
  "pea". Crop words now match whole words only.
- Understands more phrasings and speech-to-text spellings (गेंहू, एम एस पी, पी एम किसान, kahan bechu, mausam...).
- Speaking: Chrome's voice list loads late, so the first answers had no Hindi voice; long answers were cut off
  after ~15 s; "cancel then speak" was sometimes dropped; ₹ and emoji were read out oddly. All handled in
  `src/lib/speech.js`. If the device has no Hindi voice, the assistant says so instead of staying silent.
- Microphone: clear messages for blocked mic, no speech, no internet, and non-https pages (the mic never works on
  http://192.168.x.x); duplicated words on Android Chrome fixed; the answer to a spoken question always uses
  the latest settings.
- Weather advice in Hindi is now the full translated advisory (it used a separate, partial list before).
- The onboarding "Speak instead of type" button did nothing (no click handler). It now fills the name by voice.

## Other
- Mandi price cards showed "· undefined" when a market had no district.
- Offline demo mode now has a 7-day forecast, so weather, rain and advice work in demos.

# v14 - fixes before going live

## Security (backend)
- **Other farmers' data was readable.** Any logged-in user could pass another user's `landId` to
  `/api/crops/recommendations` or `/api/crops/zone-info`, another `userId` to `/api/notifications`, or
  subscribe alerts for someone else via `/api/mandi/alerts`. All three now use the logged-in user from the
  token; someone else's `landId` returns 404.
- **Expired/missing login returned an empty 403** (the existing test `requestsWithoutTokenAreRejected`
  expected 401 and failed). Now a JSON `401`, which the frontend uses to send the user back to login.
- `MandiControllerTest` called login-protected endpoints without a token (so it failed); it now sends one.
- Sign-up validates the phone (10-digit Indian mobile), name length (max 120) and password length (8-72;
  BCrypt ignores bytes after 72). Profile save validates field lengths, coordinates and land size, so bad
  input gets a clear 400 instead of a database error shown as "duplicate phone number".

## Reliability (backend)
- Unexpected errors were swallowed without any log line. They are now logged with the stack trace.
- Unknown URLs returned 500; now 404. Wrong HTTP method: 405. Bad arguments: 400.
- Weather calls had no timeout (a slow Open-Meteo could hold server threads indefinitely): now 4 s connect /
  6 s read. A failing outside service returns 502 with a plain message instead of a generic 500.
- `/error` is reachable without login, so real errors are no longer masked as 401.

## Frontend
- Login with a wrong password showed "Request failed with status code 401". All errors now show the
  server's own message, or a plain one ("Cannot reach the AgriSaathi server", "You are offline", ...).
- When the login expires while the app is open, the user is sent to the login page instead of every page failing.
- If the server is down when the app opens, the user was silently logged out. Now a "Cannot reach
  AgriSaathi / Try again" screen keeps them logged in.
- A crash in any page showed a blank white screen. An error boundary now shows a recovery screen.
- Onboarding: a failed save left the button stuck on "Loading" with no message; the name typed at sign-up
  was overwritten with "Farmer"; a land area of 0 could be saved. All fixed.
- Seed Advisor stayed on loading skeletons forever if the request failed or returned no crops.
- Phone numbers typed as "+91 98765 43210" or "098765-43210" are accepted and normalised; invalid ones get a clear message.
- `/onboarding` now requires login.
- Dashboard weather: the place lookup sent "Bareilly, Uttar Pradesh" to a geocoder that only matches place
  names; it now searches the name and picks the result in the farmer's state.
- Removed unused imports/variables (lint), removed a stale duplicate `frontend/schema.sql`.
- Dependencies: fixed 3 high-severity advisories (vite, follow-redirects, source-map-js) with `npm audit fix`.

## Deployment
- Frontend Docker build uses Node 22 (Node 20 is end-of-life; Vite 8 needs 20.19+ or 22.12+).
- `.gitattributes` keeps `.sh` files with Linux line endings when committed from Windows (otherwise the backup script fails on the server).
- `DEPLOY.md` replaced by `GO-LIVE.md` (step by step, Oracle free tier, GitHub, backups, troubleshooting).
