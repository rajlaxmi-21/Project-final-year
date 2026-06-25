import type {
  AnalysisResult,
  ApiErrorBody,
  DashboardData,
  PermitRequest,
  PermitResponse,
} from "@/types/api";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

// ---------------------------------------------------------------------------
// Typed error class — lets callers distinguish API errors from network errors
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ---------------------------------------------------------------------------
// Internal fetch wrapper
// ---------------------------------------------------------------------------

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    const body: ApiErrorBody = await response
      .json()
      .catch(() => ({ detail: response.statusText }));

    const message =
      typeof body.detail === "string"
        ? body.detail
        : body.detail.map((e) => e.msg).join("; ");

    throw new ApiError(response.status, message);
  }

  return response.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Public API surface — one function per endpoint
// ---------------------------------------------------------------------------

export const api = {
  /** GET /dashboard-data */
  getDashboardData(): Promise<DashboardData> {
    return request<DashboardData>("/dashboard-data");
  },

  /**
   * POST /analyze-location
   * Long-running (~minutes). Triggers the full ML + PostGIS pipeline.
   * timeframe: 1–24 months back for the historical image (default 1).
   */
  analyzeLocation(lat: number, lon: number, timeframe: number = 1): Promise<AnalysisResult> {
    return request<AnalysisResult>("/analyze-location", {
      method: "POST",
      body: JSON.stringify({ lat, lon, timeframe }),
    });
  },

  /** POST /permits  →  201 PermitResponse */
  addPermit(permit: PermitRequest): Promise<PermitResponse> {
    return request<PermitResponse>("/permits", {
      method: "POST",
      body: JSON.stringify(permit),
    });
  },
};
