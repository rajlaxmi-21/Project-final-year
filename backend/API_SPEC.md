# GreenGuard Backend — API Specification

Base URL: `http://127.0.0.1:8000`  
Swagger UI: `http://127.0.0.1:8000/docs`  
OpenAPI JSON: `http://127.0.0.1:8000/openapi.json`

---

## Endpoints

---

### GET /

Health check.

**Response 200**
```json
{ "message": "GreenGuard Backend Running ✅" }
```

---

### GET /dashboard-data

Returns aggregate counts for the public dashboard.

**Response 200**
```json
{
  "total_reports":  12,
  "active_permits": 5,
  "illegal_areas":  12,
  "total_loss":     1200
}
```

| Field | Source | Notes |
|-------|--------|-------|
| `total_reports` | `COUNT(*) FROM detected_deforestation` | Total satellite detections ever recorded |
| `active_permits` | `COUNT(*) FROM permits` | Total permit rows (not filtered by status) |
| `illegal_areas` | same as `total_reports` | Derived; not independently queried |
| `total_loss` | `total_reports * 100` | Rough estimate in m²; placeholder formula |

---

### POST /analyze-location

Triggers the full deforestation analysis pipeline for a coordinate.  
**Long-running** — SSH to AWS EC2, satellite image download, ML inference, PostGIS write.

**Request body**
```json
{ "lat": 18.5204, "lon": 73.8567 }
```

| Field | Type | Required |
|-------|------|----------|
| `lat` | `float` | yes |
| `lon` | `float` | yes |

**Response 200**
```json
{
  "before_rgb":                   "<base64-encoded PNG string>",
  "after_rgb":                    "<base64-encoded PNG string>",
  "overlay":                      "<base64-encoded PNG string>",
  "total_green_cover_loss_km2":   0.0142,
  "illegal_area_km2":             0.0098,
  "legal_area_km2":               0.0044,
  "total_legal_deforestation_count": 2,
  "before_date":                  "20230210",
  "after_date":                   "20231105",
  "illegal_polygons": [
    { "id": "P12", "area": 0.0051, "centroid": [73.856, 18.521] },
    { "id": "P7",  "area": 0.0031, "centroid": [73.859, 18.519] }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| `before_rgb` | `string` | Base64 PNG — RGB composite of earlier Sentinel-2 image |
| `after_rgb` | `string` | Base64 PNG — RGB composite of later Sentinel-2 image |
| `overlay` | `string` | Base64 PNG — after image with red pixels marking deforested areas |
| `total_green_cover_loss_km2` | `float` | Total detected vegetation loss in km² |
| `illegal_area_km2` | `float` | Portion with status `POTENTIALLY_ILLEGAL` |
| `legal_area_km2` | `float` | Portion with status `PERMITTED` |
| `total_legal_deforestation_count` | `int` | Count of `PERMITTED` detections |
| `before_date` | `string` | Image acquisition date, format `YYYYMMDD` |
| `after_date` | `string` | Image acquisition date, format `YYYYMMDD` |
| `illegal_polygons` | `array` | Top 5 illegal polygons, sorted by area descending |
| `illegal_polygons[].id` | `string` | `"P" + detection_id` from `verification_results` |
| `illegal_polygons[].area` | `float` | Area in km² |
| `illegal_polygons[].centroid` | `[float, float]` | `[longitude, latitude]` |

**No error response is defined** — endpoint currently raises unhandled 500 on any failure.

---

### POST /permits

Inserts a new permit into the `permits` table.

**Request body — `PermitRequest`**
```json
{
  "permit_id":    "P-2024-001",
  "geometry": {
    "type": "Polygon",
    "coordinates": [
      [
        [73.850, 18.515],
        [73.860, 18.515],
        [73.860, 18.525],
        [73.850, 18.525],
        [73.850, 18.515]
      ]
    ]
  },
  "issue_date":    "2024-06-01",
  "permit_type":   "Construction",
  "authority":     "Pune Municipal Corporation",
  "project_name":  "IT Park Phase 2",
  "status":        "Approved"
}
```

| Field | Type | Constraints |
|-------|------|-------------|
| `permit_id` | `string` | Primary key — must be unique across `permits` table |
| `geometry` | `object` | GeoJSON geometry; `type` must be `"Polygon"` |
| `geometry.type` | `string` | Validated in Python before DB call; non-Polygon → 422 |
| `geometry.coordinates` | `array` | GeoJSON coordinate ring(s); coordinates are `[lon, lat]` |
| `issue_date` | `string` | `"YYYY-MM-DD"` — stored as PostgreSQL `DATE` |
| `permit_type` | `string` | One of: `Construction`, `Road Work`, `Commercial`, `Residential` (not enforced server-side) |
| `authority` | `string` | Name of issuing authority |
| `project_name` | `string` | Project description |
| `status` | `string` | One of: `Approved`, `Pending`, `Rejected` (not enforced server-side) |

**SQL executed (parameterized)**
```sql
INSERT INTO permits (
    permit_id, geometry, issue_date,
    permit_type, authority, project_name, status
)
VALUES (
    %s,
    ST_SetSRID(ST_GeomFromGeoJSON(%s), 4326),
    %s, %s, %s, %s, %s
)
RETURNING permit_id;
```

**Response 201 — `PermitResponse`**
```json
{
  "message":   "Permit added successfully.",
  "permit_id": "P-2024-001"
}
```

**Error responses**

| Status | Condition | Body |
|--------|-----------|------|
| 422 | `geometry.type` is not `"Polygon"` | `{ "detail": "geometry.type must be 'Polygon', got 'Point'." }` |
| 409 | `permit_id` already exists (PG code 23505) | `{ "detail": "Permit ID 'P-2024-001' already exists." }` |
| 500 | Any other database error | `{ "detail": "Database error: <pgerror message>" }` |
| 422 | Missing required field (Pydantic) | FastAPI standard validation error body |

---

## CORS Policy

Allowed origins (development):
- `http://localhost:3000`
- `http://127.0.0.1:3000`

Allowed methods: all  
Allowed headers: all  
Credentials: allowed

---

## Known Issues and Limitations

### Status field mismatch — permits vs verification
The `POST /permits` endpoint accepts `status` values of `"Approved"`, `"Pending"`, or `"Rejected"`.  
However, `services/verification.py` joins permits with the condition `AND p.status = 'active'`.  
**Effect:** No permit submitted through the current API will ever match the verification spatial join,
because none will have `status = 'active'`. Permits must be manually updated to `status = 'active'` in the
database for them to influence permit verification results.

### Authentication
There is no authentication on any endpoint. The `POST /permits` endpoint is publicly accessible.
The authority role check exists only in the Streamlit frontend session state.

### analyze-location has no input validation
`POST /analyze-location` accepts `data: dict` with no Pydantic model. Missing or non-numeric `lat`/`lon`
will raise an unhandled 500.

### dashboard-data uses a placeholder formula
`total_loss` is `COUNT(detected_deforestation) * 100` — not a real area measurement.  
`illegal_areas` is a duplicate of `total_reports`, not an independent query.

### analyze-location has no timeout or async handling
The endpoint is synchronous and can take several minutes (SSH + ML inference). During this time the
uvicorn worker is blocked. Do not serve this with a single-worker setup in production.
