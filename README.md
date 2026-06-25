# GreenGuard — Setup Guide

GreenGuard detects urban deforestation from Sentinel-2 satellite imagery, cross-references detections against approved permits, and flags potentially illegal vegetation loss.

---

## Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL with PostGIS extension
- AWS EC2 instance running with the Sentinel-2 fetch script (contact team for `.pem` key)

---

## 1. Clone the Repository

```bash
git clone https://github.com/rajlaxmi-21/BE-project.git
cd BE-project
```

---

## 2. Database Setup (PostgreSQL + PostGIS)

Open pgAdmin (or psql) and create a database named `FinalYearProject`, then run:

```sql
CREATE EXTENSION postgis;

CREATE TABLE permits (
    permit_id    VARCHAR(50) PRIMARY KEY,
    geometry     GEOMETRY(POLYGON, 4326),
    issue_date   DATE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    permit_type  VARCHAR(100),
    authority    VARCHAR(100),
    project_name VARCHAR(255),
    status       VARCHAR(50)
);

CREATE TABLE detected_deforestation (
    detection_id SERIAL PRIMARY KEY,
    geometry     GEOMETRY(POLYGON, 4326),
    centroid     GEOMETRY(POINT, 4326)
                     GENERATED ALWAYS AS (ST_Centroid(geometry)) STORED,
    detected_at  DATE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Then update the hard-coded credentials in these files to match your local PostgreSQL setup:

- `backend/db.py` — `user`, `password`, `host`, `port`, `dbname`
- `backend/services/verification.py` — `dbname`, `host`, `port`

---

## 3. Backend Setup (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate      # macOS/Linux
# venv\Scripts\activate       # Windows

pip install -r requirements.txt
uvicorn main:app --reload
```

- API: http://127.0.0.1:8000
- Swagger docs: http://127.0.0.1:8000/docs

**Other hard-coded values to update before first run:**

| File | What to change |
|------|---------------|
| `backend/services/image_fetch.py` | EC2 host IP, SSH user, `.pem` key path, remote file paths |
| `backend/services/deforestation.py` | `SAVE_PATH` — local folder for intermediate TIF outputs |
| `backend/services/analysis.py` | `SAVE_PATH` — must exist on disk |

---

## 4. Frontend Setup (React)

```bash
cd frontend-react
npm install
npm run dev
```

- UI: http://localhost:5173

To type-check and build for production:

```bash
npm run build
```

**Environment variable:** set `VITE_API_URL` in `frontend-react/.env` if the backend runs on a different host/port than the default `http://127.0.0.1:8000`.

---

## 5. AWS Setup (Satellite Image Fetching)

- Obtain the `.pem` key file from your team
- Save it locally and update the path in `backend/services/image_fetch.py`:

```python
KEY = "/path/to/your/keypair.pem"
```

Make sure the EC2 instance is running before triggering any analysis.

---

## 6. Run the Full System

```bash
# Terminal 1 — backend
cd backend && source venv/bin/activate && uvicorn main:app --reload

# Terminal 2 — frontend
cd frontend-react && npm run dev
```

Open http://localhost:5173, navigate to **Analytics**, draw a polygon on the map, and click **Analyze**.

---

## Notes

- Do not commit `.pem` files or `.tif` files to git (both are in `.gitignore`)
- Permits inserted via the UI use status `Approved` — the verification pipeline matches against `Approved` permits only
- The `/analyze-location` endpoint is synchronous and can take several minutes; keep the browser tab open during analysis
