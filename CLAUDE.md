# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**GreenGuard** — a geospatial platform for detecting urban deforestation using Sentinel-2 satellite imagery and machine learning. The system classifies vegetation loss, cross-references against approved permits, and flags potentially illegal deforestation.

## Running the Project

**Backend (FastAPI):**
```bash
cd backend
venv\Scripts\activate   # Windows
uvicorn main:app --reload
# API at http://127.0.0.1:8000 | Swagger at http://127.0.0.1:8000/docs
```

**Frontend (Streamlit):**
```bash
cd frontend
venv\Scripts\activate   # Windows
streamlit run app.py
# UI at http://localhost:8501
```

**Database:**
- PostgreSQL with PostGIS extension enabled
- Database name: `FinalYearProject`
- See README.md for table creation SQL (`permits`, `detected_deforestation`, `verification_results`)

**AWS dependency:** `backend/services/image_fetch.py` SSHes into a remote EC2 instance to fetch Sentinel-2 GeoTIFF files. Requires a `.pem` key file with path configured in that file.

## Architecture

### Request Flow
```
Streamlit (frontend/pages/2_Analytics.py)
  → draws polygon on Folium map
  → POST /analyze-location (lat, lon) to FastAPI
      → services/analysis.py orchestrates:
          1. image_fetch.py  — SSH/SCP Sentinel-2 TIFFs from AWS EC2
          2. deforestation.py — extract spectral features (NDVI, NDRE, NDMI, NBR, EVI, FAI)
                              → RF model predict vegetation before/after
                              → compute change mask → GeoDataFrame → insert into PostGIS
          3. verification.py  — ST_Intersects with permits table
                              → label PERMITTED (≥80% overlap) or POTENTIALLY_ILLEGAL
                              → return stats + base64 images
      → JSON response with images + deforestation polygons + stats
  → Frontend displays overlay maps and metrics
```

### Key Backend Files
| File | Role |
|------|------|
| `backend/main.py` | FastAPI app; 3 endpoints: `GET /`, `POST /analyze-location`, `GET /dashboard-data` |
| `backend/db.py` | psycopg2 connection helper |
| `backend/services/analysis.py` | Top-level orchestrator calling all services |
| `backend/services/image_fetch.py` | SSH/SCP to AWS EC2; downloads 2 TIF files (before/after) |
| `backend/services/deforestation.py` | Feature extraction, RF inference, mask cleanup, PostGIS insertion |
| `backend/services/verification.py` | Spatial join (deforestation ↔ permits), stats, illegal classification |
| `backend/model/model.pkl` | Pre-trained Random Forest (12 MB, do not retrain casually) |

### Key Frontend Files
| File | Role |
|------|------|
| `frontend/app.py` | Home/landing page |
| `frontend/pages/1_Dashboard.py` | KPI cards + monitored locations map |
| `frontend/pages/2_Analytics.py` | Map draw + analysis trigger + results display |
| `frontend/pages/3_Report.py` | Report generation |
| `frontend/pages/4_Login.py` | Admin authentication |
| `frontend/pages/5_Super.py` | Super admin controls |
| `frontend/pages/6_Authority_Home.py` | Authority permit management |
| `frontend/utils/api.py` | HTTP client for backend |
| `frontend/components/navbar.py` | Role-based navigation |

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
- **`backend/services/verification.py`** — Duplicate DB credentials (separate from `db.py`)

All of these should be moved to environment variables (`.env` file, excluded by `.gitignore`).

## Tech Stack

- **Backend:** FastAPI + uvicorn, SQLAlchemy + GeoAlchemy2, psycopg2, rasterio, geopandas, scikit-learn, scikit-image, numpy, scipy
- **Frontend:** Streamlit, folium + streamlit-folium, geopandas, geopy
- **Database:** PostgreSQL + PostGIS
- **ML:** Random Forest (scikit-learn), multi-band Sentinel-2 spectral indices
- **Infra:** AWS EC2 hosts the Sentinel-2 imagery; accessed via SSH from backend
