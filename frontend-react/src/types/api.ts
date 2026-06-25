// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export interface DashboardData {
  total_reports: number;
  active_permits: number;
  illegal_areas: number;
  total_loss: number;
}

// ---------------------------------------------------------------------------
// Analysis
// ---------------------------------------------------------------------------

export interface IllegalPolygon {
  id: string;
  area: number;          // km²
  centroid: [number, number]; // [longitude, latitude]
}

export interface AnalysisResult {
  before_rgb: string;                     // base64 PNG
  after_rgb: string;                      // base64 PNG
  overlay: string;                        // base64 PNG — after image + red urban green cover loss mask
  verification_overlay: string;           // base64 PNG — verification overlay
  total_green_cover_loss_km2: number;
  illegal_area_km2: number;
  legal_area_km2: number;
  total_legal_deforestation_count: number;
  before_date: string;                    // "YYYYMMDD"
  after_date: string;                     // "YYYYMMDD"
  illegal_polygons: IllegalPolygon[];     // top 5, sorted by area desc
}

// ---------------------------------------------------------------------------
// Permits
// ---------------------------------------------------------------------------

export interface GeoJSONPolygon {
  type: "Polygon";
  coordinates: number[][][]; // [ring][point][lon, lat]
}

export interface PermitRequest {
  permit_id: string;
  geometry: GeoJSONPolygon;
  issue_date: string;   // "YYYY-MM-DD"
  permit_type: PermitType;
  authority: string;
  project_name: string;
  status: PermitStatus;
}

export interface PermitResponse {
  message: string;
  permit_id: string;
}

export type PermitType = "Construction" | "Road Work" | "Commercial" | "Residential";
export type PermitStatus = "Approved" | "Pending" | "Rejected";

// ---------------------------------------------------------------------------
// API errors
// ---------------------------------------------------------------------------

export interface ApiErrorBody {
  detail: string | Array<{ msg: string; loc: string[] }>;
}
