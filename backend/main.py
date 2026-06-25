import json

import psycopg2
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Any, Dict

from services.analysis import analyze_area
from db import get_connection

app = FastAPI(title="GreenGuard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    lat: float
    lon: float
    timeframe: int = Field(default=1, ge=1, le=24)


class PermitRequest(BaseModel):
    permit_id: str
    geometry: Dict[str, Any]   # GeoJSON geometry object — must have type == "Polygon"
    issue_date: str             # "YYYY-MM-DD"
    permit_type: str
    authority: str
    project_name: str
    status: str


class PermitResponse(BaseModel):
    message: str
    permit_id: str

@app.get("/")
def home():
    return {"message": "GreenGuard Backend Running ✅"}


@app.post("/analyze-location")
def analyze(data: AnalyzeRequest):
    result = analyze_area(data.lat, data.lon, timeframe=data.timeframe)
    return result

@app.get("/dashboard-data")
def dashboard():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) FROM detected_deforestation")
    detections = cur.fetchone()[0]

    cur.execute("SELECT COUNT(*) FROM permits")
    permits = cur.fetchone()[0]

    cur.close()
    conn.close()

    return {
        "total_reports": detections,
        "active_permits": permits,
        "illegal_areas": detections,
        "total_loss": detections * 100
    }


@app.post("/permits", status_code=201, response_model=PermitResponse)
def add_permit(permit: PermitRequest):
    if permit.geometry.get("type") != "Polygon":
        raise HTTPException(
            status_code=422,
            detail=(
                f"geometry.type must be 'Polygon', "
                f"got '{permit.geometry.get('type')}'."
            ),
        )

    conn = get_connection()
    cur = conn.cursor()

    try:
        cur.execute(
            """
            INSERT INTO permits (
                permit_id,
                geometry,
                issue_date,
                permit_type,
                authority,
                project_name,
                status
            )
            VALUES (
                %s,
                ST_SetSRID(ST_GeomFromGeoJSON(%s), 4326),
                %s,
                %s,
                %s,
                %s,
                %s
            )
            RETURNING permit_id;
            """,
            (
                permit.permit_id,
                json.dumps(permit.geometry),
                permit.issue_date,
                permit.permit_type,
                permit.authority,
                permit.project_name,
                permit.status,
            ),
        )
        inserted_id = cur.fetchone()[0]
        conn.commit()

    except psycopg2.Error as e:
        conn.rollback()
        if e.pgcode == "23505":
            raise HTTPException(
                status_code=409,
                detail=f"Permit ID '{permit.permit_id}' already exists.",
            )
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {e.pgerror or str(e)}",
        )
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cur.close()
        conn.close()

    return PermitResponse(
        message="Permit added successfully.",
        permit_id=inserted_id,
    )