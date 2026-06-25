# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**GreenGuard** — a geospatial platform for detecting urban deforestation using Sentinel-2 satellite imagery and machine learning. The system classifies vegetation loss, cross-references against approved permits, and flags potentially illegal deforestation.

## Running the Project

**Backend (FastAPI):**
```bash
cd backend
source venv/bin/activate   # macOS/Linux
uvicorn main:app --reload
# API at http://127.0.0.1:8000 | Swagger at http://127.0.0.1:8000/docs
```

**Frontend — React:**
```bash
cd frontend-react
npm install       # first time only
npm run dev
# UI at http://localhost:5173
```

**Type-check + production build:**
```bash
cd frontend-react
npm run build     # runs tsc -b && vite build
```

**Database:**
- PostgreSQL with PostGIS extension enabled
- Database name: `FinalYearProject`
- See README.md for table creation SQL (`permits`, `detected_deforestation`, `verification_results`)

**AWS dependency:** `backend/services/image_fetch.py` SSHes into a remote EC2 instance to fetch Sentinel-2 GeoTIFF files. Requires a `.pem` key file with path configured in that file.

> The Streamlit frontend (`frontend/`) has been removed from the repo. Do not restore it.

## Architecture

### Request Flow
```
Analytics.tsx (frontend-react)
  → user draws polygon on Leaflet map (DrawControl)
  → POST /analyze-location { lat, lon, timeframe } to FastAPI
      → services/analysis.py orchestrates:
          1. image_fetch.py  — SSH into EC2, calls fetch.get_images(lat, lon, timeframe)
                             — SCP downloads current.tif + previous.tif
          2. deforestation.py — extract spectral features (NDVI, NDRE, NDMI, NBR, EVI, FAI)
                              → RF model predict vegetation before/after
                              → compute change mask → GeoDataFrame → insert into PostGIS
          3. verification.py  — ST_Intersects with permits table
                              → label PERMITTED (≥80% overlap) or POTENTIALLY_ILLEGAL
                              → return stats + base64 images
      → JSON: before_rgb, after_rgb, overlay, verification_overlay, stats, illegal_polygons
  → Analytics.tsx renders satellite images + stat cards + illegal polygon list
```

`timeframe` (1–24 months) controls how far back `fetch.get_images()` on EC2 anchors the "previous" image. The EC2-side script `~/fetch.py` accepts this and searches ±30 days around the target date.

### Key Backend Files
| File | Role |
|------|------|
| `backend/main.py` | FastAPI app; endpoints: `GET /`, `POST /analyze-location`, `GET /dashboard-data`, `POST /permits` |
| `backend/db.py` | psycopg2 connection helper (credentials hard-coded; see Known Configuration Issues) |
| `backend/services/analysis.py` | Orchestrator: calls image_fetch → deforestation → verification |
| `backend/services/image_fetch.py` | SSH/SCP to EC2; `fetch_images(lat, lon, timeframe=1)` |
| `backend/services/deforestation.py` | Feature extraction, RF inference, mask cleanup, PostGIS insertion |
| `backend/services/verification.py` | `DROP/CREATE TABLE verification_results` + summary stats + top-5 illegal polygons + `create_verification_overlay_tif(reference_tif_path, after_rgb)` which paints PERMITTED=green / POTENTIALLY_ILLEGAL=red on top of the after satellite image and returns a `(H, W, 3)` float array; has its own hard-coded DB credentials separate from `db.py` |
| `backend/utils/image_utils.py` | `convert_to_png(tif_path)` — normalises Sentinel-2 bands 4/3/2 from GeoTIFF to RGB PNG |
| `backend/model/model.pkl` | Pre-trained Random Forest (12 MB, do not retrain casually) |

### Key React Frontend Files
| File | Role |
|------|------|
| `frontend-react/src/App.tsx` | Root: BrowserRouter → QueryClientProvider → ThemeProvider → AuthProvider → AppRoutes |
| `frontend-react/src/routes/index.tsx` | React Router v6 route tree; authority routes are protected |
| `frontend-react/src/api/client.ts` | Single fetch wrapper + typed `api` object (one method per endpoint) |
| `frontend-react/src/types/api.ts` | All request/response TypeScript interfaces |
| `frontend-react/src/pages/Analytics.tsx` | Map draw + timeframe selector + analysis trigger + results display |
| `frontend-react/src/pages/Dashboard.tsx` | KPI cards from `/dashboard-data` |
| `frontend-react/src/pages/AddPermit.tsx` | Authority form to POST /permits; map defaults to ESRI satellite view with a toggle to switch to OSM street view |
| `frontend-react/src/components/maps/DrawControl.tsx` | leaflet-draw integration; emits center + GeoJSON on shape complete |
| `frontend-react/src/context/AuthContext.tsx` | Role-based auth (localStorage); provides `login`, `logout`, `role` |

### React Frontend Tech Notes
- **Vite + React 18 + TypeScript** — `npm run build` runs `tsc -b && vite build`
- **TanStack Query v5** — `useMutation` for `/analyze-location` (long-running, not a query); `useQuery` for dashboard
- **React Leaflet + leaflet-draw** — map drawing in `DrawControl`; Leaflet default icon fix in `src/lib/leaflet-icons.ts`
- **shadcn/ui** (Radix primitives + Tailwind CVA) — Button, Input, Label, Card, Badge live in `src/components/ui/`
- **react-hook-form** — used in `AddPermit.tsx` for the permit submission form
- **`VITE_API_URL`** env var overrides the default `http://127.0.0.1:8000` backend URL
- **No test suite** — there are no test files in either the frontend or backend; TypeScript type-checking (`npm run build`) is the primary static correctness check

### Database Schema
- `permits` — approved deforestation permits (geometry + metadata)
- `detected_deforestation` — detected loss polygons (geometry + detection date)
- `verification_results` — computed join; deforestation matched against permits

Spatial queries use PostGIS functions (`ST_Intersects`, `ST_Area`, `ST_Union`, etc.) via raw SQL in `verification.py`.

## Known Configuration Issues

Several values are hard-coded and need updating per deployment:

- **`backend/db.py`** — PostgreSQL credentials (`user`, `password`, `host`, `port`, `dbname`)
- **`backend/services/image_fetch.py`** — AWS EC2 host IP, SSH user, `.pem` key path, remote file paths
- **`backend/services/deforestation.py`** — Output path for result images (`SAVE_PATH`)
- **`backend/services/verification.py`** — Separate hard-coded DB credentials (only `dbname`/`host`/`port`; missing `user` and `password` compared to `db.py`)

All of these should be moved to environment variables (`.env` file, excluded by `.gitignore`).

## Known Limitation

**`/analyze-location` blocks the worker:** the endpoint is synchronous and can take several minutes (SSH + download + ML inference). A single-worker uvicorn will be fully blocked during this time. Do not run with a single worker in production.

## Tech Stack

- **Backend:** FastAPI + uvicorn, psycopg2, rasterio, geopandas, scikit-learn, numpy, scipy
- **Frontend (React):** Vite, React 18, TypeScript, TanStack Query v5, React Router v6, React Leaflet, react-hook-form, shadcn/ui, Tailwind CSS
- **Database:** PostgreSQL + PostGIS
- **ML:** Random Forest (scikit-learn), multi-band Sentinel-2 spectral indices
- **Infra:** AWS EC2 hosts the Sentinel-2 imagery + `fetch.py`; accessed via SSH from backend
