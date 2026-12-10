# WeatherRoute

## 1. Project Introduction

**WeatherRoute helps you pick the safest truck route by checking the weather the truck will actually drive through.**

A long trip takes many hours, and the weather at the start is not the weather the truck meets later. WeatherRoute works out where the truck will be and when, then checks the forecast for that exact place and time.

**Who is it for?** Dispatchers, fleet managers and truck drivers.

**How it works**

1. Enter the start, the destination, the departure time and the load weight.
2. The app finds up to 3 different routes.
3. It estimates when the truck will reach each point along every route.
4. It checks the weather forecast for each of those points and times.
5. It rates each route: **Low, Moderate, High, Severe or No Travel**.
6. It recommends the safest route and explains why.

Everything is shown on an interactive map.

---

## 2. Tech Stack

| Part | Technology | What it does |
|---|---|---|
| Website | React, Tailwind CSS, Leaflet | The pages, forms and map |
| Server | Python, Django | Finds routes, checks weather, calculates risk |
| Database | PostgreSQL | Saves every analysis |
| Maps and routes | Geoapify (free key needed) | Place search, routes, map images |
| Weather | Open-Meteo (free) | Hourly weather forecasts |

---

## 3. Features

- Place search with suggestions as you type
- Up to 3 routes compared side by side (distance, time, risk)
- Colour-coded weather risk along each route
- A **Recommended** label on the safest route, with the reason
- Clear warnings when travel is too dangerous
- Weather map for the next 48 hours
- Optional rest and fuel stops
- Every analysis is saved

**What the risk ratings mean**

| Rating | Meaning |
|---|---|
| Low | Normal driving conditions |
| Moderate | Take some care |
| High | Difficult conditions |
| Severe | Dangerous conditions |
| No Travel | Do not drive |

Ratings come from wind, rain and snow. Heavy loads (over 30,000 lb in strong wind) raise the rating. Full thresholds are in [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

**Limits:** the app does not check bridge heights or road weight limits, and forecasts only go about 16 days ahead.

---


**Before you start, install:**
- Python 3.12 or newer (tick "Add Python to PATH" when installing)
- Node.js 20 or newer
- PostgreSQL (or Docker Desktop)


**Step 1: Create the database**
```powershell
psql -U postgres -c "CREATE DATABASE weather_truck_routing;"
```
Using Docker instead? Run `docker compose up -d db` (the database password is then `postgres`).

**Step 2: Check your settings**

The `.env` file is already in the project folder. Open it and check:
- `DB_PASSWORD` matches the password of PostgreSQL on this computer
- `GEOAPIFY_API_KEY` and `VITE_GEOAPIFY_API_KEY` are filled in (free keys from https://myprojects.geoapify.com)

If `.env` is missing, create it with `copy .env.example .env` and fill in `DB_PASSWORD`, `GEOAPIFY_API_KEY` and `VITE_GEOAPIFY_API_KEY`.

**Step 3: Install the server (one time only)**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
python manage.py migrate
cd ..
```
If PowerShell blocks the activate script, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once and try again.

**Step 4: Install and start the app**
```powershell
cd frontend
npm install
npm run dev
```
This starts the website and the server together. Press `Ctrl + C` to stop both.

**Step 5: Open it** at http://localhost:5173


## 4. How to Test

**Quick check by hand (about 1 minute)**

1. Open http://localhost:5173
2. Enter **Dallas, TX** as the start and **Denver, CO** as the destination.
3. Choose a departure time and a load weight.
4. Click **Analyze Routes**.

You should see:
- Up to 3 routes
- One route marked **Recommended**
- A map with coloured checkpoints

**Automatic tests**

Server tests:
```powershell
cd backend
.\.venv\Scripts\python -m pytest
```

Website tests:
```powershell
cd frontend
npm test
```

Every test should pass.

---

## More Details

Developer reference: [docs/TECHNICAL.md](docs/TECHNICAL.md) · Rules and assumptions: [docs/METHODOLOGY.md](docs/METHODOLOGY.md)
