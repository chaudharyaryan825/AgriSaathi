# Making AgriSaathi live (step by step)

End result: `https://<something>` that anyone can open on a phone, running the React app, the
Spring Boot API and MySQL on one Linux server with automatic HTTPS. Everything is described in
`docker-compose.yml`, so the server only needs Docker.

Time: about 1.5 to 2 hours the first time. Cost: ₹0 on Oracle's free tier (a card is needed for verification).

```
Phone / browser ──https──> Caddy (web container: React files + HTTPS certificate)
                              └── /api/* ──> Spring Boot (api container) ──> MySQL (db container)
```

---

## Step 0. Check it works on your laptop first

```
cd backend
mvn test
```
All tests must pass. If one fails, fix that before going further; a server will not fix it.
Then run the app locally the usual way (`run-backend.bat`, `run-frontend.bat`) and click through
sign-up, onboarding, every page and logout once.

## Step 1. Put the code on GitHub (private repo)

On github.com create a **private** repository named `AgriSaathi` (no README). Then in the `AgriSaathi` folder:

```
git init
git add .
git status                 # .env files must NOT be in this list
git commit -m "AgriSaathi"
git branch -M main
git remote add origin https://github.com/aradhya-choudhary/AgriSaathi.git
git push -u origin main
```
`.gitignore` already excludes `.env`, `node_modules`, `target` and `dist`. Never commit an API key or password.

## Step 2. Get a data.gov.in API key

Sign up at data.gov.in, open "My Account", generate an API key. Without it the app still works,
but there are no live mandi prices.

## Step 3. Create the free server (Oracle Cloud Always Free)

1. Create an Oracle Cloud account. Pick home region **India West (Mumbai)** or **India South (Hyderabad)**:
   the home region cannot be changed later, and free VMs can only be made there.
2. Compute → Instances → Create instance:
   - Image: **Canonical Ubuntu 24.04**
   - Shape: **Ampere → VM.Standard.A1.Flex**, **2 OCPU, 12 GB memory** (the Always Free maximum since mid-2026; asking for more makes it a paid VM)
   - Networking: keep "Assign a public IPv4 address" on
   - SSH keys: "Generate a key pair for me" → **download the private key** (you cannot download it later)
3. "Out of capacity" error is common for free VMs. Try another availability domain, try 1 OCPU / 6 GB, or retry later. It is not your mistake.
4. Note the **Public IP** shown on the instance page (example below: `203.0.113.7`).

Open the web ports, in **two** places (both are needed):

- **Oracle network:** instance page → Subnet → Security List → Add Ingress Rules:
  source `0.0.0.0/0`, TCP, destination port `80`; add another for `443`.
- **The VM's own firewall:** done in step 4 below.

If Oracle refuses you entirely, any paid VPS with Ubuntu 24.04 and **at least 2 GB RAM** works with
the same steps (the login user may be `root` instead of `ubuntu`).

## Step 4. Log in to the server and install Docker

From Windows PowerShell (the key file is the one you downloaded):
```
ssh -i C:\Users\YOU\Downloads\ssh-key.key ubuntu@203.0.113.7
```
If Windows says the key's permissions are too open:
```
icacls C:\Users\YOU\Downloads\ssh-key.key /inheritance:r /grant:r "$($env:USERNAME):(R)"
```

On the server:
```bash
# open ports 80 and 443 in Oracle's Ubuntu firewall
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save

# Docker + compose
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
exit
```
Log in again (so the docker group applies) and check: `docker compose version`.

## Step 5. Get the code onto the server

```bash
sudo mkdir -p /opt/agrisaathi && sudo chown ubuntu:ubuntu /opt/agrisaathi
git clone https://github.com/aradhya-choudhary/AgriSaathi.git /opt/agrisaathi
cd /opt/agrisaathi
```
For a private repo, GitHub asks for a username and password: the password is a **personal access
token** (GitHub → Settings → Developer settings → Fine-grained tokens, read-only access to this one repo).

## Step 6. Fill in the settings

```bash
cp .env.example .env
openssl rand -base64 48     # copy into JWT_SECRET
openssl rand -base64 24     # copy into DB_PASSWORD
openssl rand -base64 24     # copy into DB_ROOT_PASSWORD
nano .env
```
| Setting | What to put |
|---|---|
| `SITE_ADDRESS` | No domain yet: `203.0.113.7.sslip.io` (your IP + `.sslip.io`). With a domain: `agrisaathi.yourdomain.in` |
| `JWT_SECRET`, `DB_PASSWORD`, `DB_ROOT_PASSWORD` | the three random values above |
| `DATA_GOV_IN_API_KEY` | your key from step 2 |
| `CONTACT_EMAIL` | an email you read (shown on the privacy page) |

Save with Ctrl+O, Enter, Ctrl+X. Never share this file.

## Step 7. Start it

```bash
docker compose up -d --build
docker compose logs -f api
```
The first build takes 10 to 15 minutes. Wait for `Started AgriSaathiApplication`, then press Ctrl+C
(the app keeps running). The API refuses to start if a secret is weak; the log says which one.

## Step 8. Check it

1. `https://203.0.113.7.sslip.io/api/health` shows `"status":"UP"`.
2. Open `https://203.0.113.7.sslip.io` on your phone **on mobile data** (not your Wi-Fi), sign up, finish onboarding, open every page.
3. `docker compose logs api | grep -i mandi` shows `Mandi API fetched ...` lines (live prices work).

There is no demo login in production (that is on purpose). Create a real account.

## Step 9. Backups (same day)

```bash
mkdir -p /opt/agrisaathi/backups
chmod +x /opt/agrisaathi/deploy/backup.sh
crontab -e
# add this line: backup every night at 2:30
30 2 * * * /opt/agrisaathi/deploy/backup.sh >> /opt/agrisaathi/backups/backup.log 2>&1
```
Run `deploy/backup.sh` once by hand and check a `.sql.gz` file appears in `backups/`.
Copy backups to your laptop now and then (`scp -i KEY ubuntu@IP:/opt/agrisaathi/backups/* .`):
Oracle can reclaim free VMs, and a backup that lives only on the same VM is lost with it.

## Updating after you change code

On your laptop: commit and `git push`. On the server:
```bash
cd /opt/agrisaathi && git pull && docker compose up -d --build
```

## Using a real domain later

Buy a domain (any registrar). Add a DNS **A record** `agrisaathi` → your server IP. Wait 10 minutes, set
`SITE_ADDRESS=agrisaathi.yourdomain.in` in `.env`, then `docker compose up -d`. HTTPS is automatic.

## When something goes wrong

| Symptom | Cause / fix |
|---|---|
| Site does not open at all | Ports 80/443 not open in **both** places (Oracle security list and the iptables commands in step 4) |
| Browser says certificate error | Ports were closed when Caddy started. Open them, then `docker compose restart web` |
| `api` keeps restarting | `docker compose logs api`: usually a weak `JWT_SECRET`/`DB_PASSWORD` or a typo in `.env` |
| "Cannot reach AgriSaathi" screen | API is down or restarting: `docker compose ps`, then the API logs |
| No mandi prices | `DATA_GOV_IN_API_KEY` missing/wrong, or the government feed has no data for that district today |
| Build fails with "killed" | Not enough memory: use at least 2 GB RAM (the Oracle 12 GB VM is plenty) |

Useful commands: `docker compose ps`, `docker compose logs --tail=200 api`, `docker compose restart api`.

## Before telling farmers about it

- [ ] `CONTACT_EMAIL` set; privacy page reviewed
- [ ] A backup exists and you restored it once:
      `gunzip -c backups/FILE.sql.gz | docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" agrisaathi'`
- [ ] A free uptime checker (e.g. UptimeRobot) watches `/api/health` and emails you
- [ ] Open-Meteo's free weather API is for non-commercial use; check their terms before charging money or showing ads
- [ ] 3 real farmers used it while you watched
