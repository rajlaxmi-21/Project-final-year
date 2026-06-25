import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import { CheckCircle, Loader2, AlertCircle, FileText, Satellite, Map, MapPin } from "lucide-react";
import DrawControl from "@/components/maps/DrawControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, ApiError } from "@/api/client";
import type { GeoJSONPolygon, PermitType, PermitStatus } from "@/types/api";
import "@/lib/leaflet-icons";

// Renders nothing; flies the Leaflet map to `target` whenever it changes
function MapFlyTo({ target }: { target: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 13);
  }, [target, map]);
  return null;
}

const ESRI_SATELLITE =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const ESRI_LABELS =
  "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
const OSM = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

const PERMIT_TYPES: PermitType[] = [
  "Construction",
  "Road Work",
  "Commercial",
  "Residential",
];

const PERMIT_STATUSES: PermitStatus[] = ["Approved", "Pending", "Rejected"];

interface FormData {
  permit_id: string;
  project_name: string;
  permit_type: PermitType;
  authority: string;
  issue_date: string;
  status: PermitStatus;
}

export default function AddPermit() {
  const [geometry, setGeometry] = useState<GeoJSONPolygon | null>(null);
  const [geoError, setGeoError] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [showSatellite, setShowSatellite] = useState(true); // true = ESRI satellite, false = OSM street
  const [locateLat, setLocateLat] = useState("");
  const [locateLon, setLocateLon] = useState("");
  const [locateTarget, setLocateTarget] = useState<[number, number] | null>(null);

  // Validates inputs and updates the target that MapFlyTo watches
  function handleLocate() {
    const lat = parseFloat(locateLat);
    const lon = parseFloat(locateLon);
    if (!isNaN(lat) && !isNaN(lon)) setLocateTarget([lat, lon]);
  }

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      permit_type: "Construction",
      issue_date: new Date().toISOString().split("T")[0],
      status: "Approved",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      api.addPermit({ ...data, geometry: geometry! }),
    onSuccess: (res) => {
      setSuccessId(res.permit_id);
      reset({
        permit_type: "Construction",
        issue_date: new Date().toISOString().split("T")[0],
        status: "Approved",
      });
      setGeometry(null);
    },
  });

  function handleShapeDrawn(_center: [number, number], geo: GeoJSONPolygon) {
    setGeometry(geo);
    setGeoError(false);
  }

  function onSubmit(data: FormData) {
    if (!geometry) {
      setGeoError(true);
      return;
    }
    setSuccessId(null);
    mutation.mutate(data);
  }

  const apiErrorMsg =
    mutation.isError
      ? mutation.error instanceof ApiError
        ? mutation.error.message
        : "An unexpected error occurred. Please try again."
      : "";

  const isDuplicate =
    mutation.error instanceof ApiError && mutation.error.status === 409;

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 space-y-8">

      <div>
        <Badge variant="secondary" className="mb-2">Authority Only</Badge>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <FileText className="h-7 w-7" />
          Add Permit
        </h1>
        <p className="text-muted-foreground mt-1">
          Draw the permit boundary on the map, then fill in the permit details below.
        </p>
      </div>

      {/* Map */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              Step 1 — Draw Permit Area
              {geometry && (
                <Badge variant="outline" className="ml-2 text-green-600 border-green-300">
                  ✓ Area selected
                </Badge>
              )}
            </CardTitle>
            <button
              type="button"
              onClick={() => setShowSatellite((v) => !v)}
              className="flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-accent transition-colors"
            >
              {showSatellite ? (
                <><Map className="h-3.5 w-3.5" /> Street view</>
              ) : (
                <><Satellite className="h-3.5 w-3.5" /> Satellite view</>
              )}
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-3">
            <Input
              type="number"
              placeholder="Latitude"
              value={locateLat}
              onChange={(e) => setLocateLat(e.target.value)}
              className="w-36"
            />
            <Input
              type="number"
              placeholder="Longitude"
              value={locateLon}
              onChange={(e) => setLocateLon(e.target.value)}
              className="w-36"
            />
            <Button type="button" variant="outline" onClick={handleLocate}>
              <MapPin className="h-4 w-4 mr-1.5" /> Locate
            </Button>
          </div>
          <div className="h-[420px] w-full rounded-lg overflow-hidden border">
            <MapContainer
              center={[20.5937, 78.9629]}
              zoom={5}
              style={{ height: "100%", width: "100%" }}
            >
              {showSatellite ? (
                <>
                  <TileLayer
                    url={ESRI_SATELLITE}
                    attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
                  />
                  <TileLayer url={ESRI_LABELS} />
                </>
              ) : (
                <TileLayer
                  url={OSM}
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
              )}
              <MapFlyTo target={locateTarget} />
              <DrawControl onShapeDrawn={handleShapeDrawn} />
            </MapContainer>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Use the rectangle or polygon tools in the top-left toolbar to draw the permit boundary.
          </p>
          {geoError && (
            <p className="mt-2 text-sm text-destructive flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              Please draw a permit area on the map before submitting.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Form */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Step 2 — Permit Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              {/* Permit ID */}
              <div className="space-y-1.5">
                <Label htmlFor="permit_id">Permit ID *</Label>
                <Input
                  id="permit_id"
                  placeholder="e.g. PERMIT-2024-001"
                  {...register("permit_id", {
                    required: "Permit ID is required",
                    pattern: {
                      value: /^[A-Za-z0-9_-]+$/,
                      message: "Only letters, numbers, hyphens and underscores allowed",
                    },
                  })}
                />
                {errors.permit_id && (
                  <p className="text-xs text-destructive">{errors.permit_id.message}</p>
                )}
              </div>

              {/* Project Name */}
              <div className="space-y-1.5">
                <Label htmlFor="project_name">Project Name *</Label>
                <Input
                  id="project_name"
                  placeholder="e.g. Highway Expansion Phase 2"
                  {...register("project_name", { required: "Project name is required" })}
                />
                {errors.project_name && (
                  <p className="text-xs text-destructive">{errors.project_name.message}</p>
                )}
              </div>

              {/* Permit Type */}
              <div className="space-y-1.5">
                <Label htmlFor="permit_type">Permit Type *</Label>
                <select
                  id="permit_type"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
                  {...register("permit_type", { required: true })}
                >
                  {PERMIT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Issuing Authority */}
              <div className="space-y-1.5">
                <Label htmlFor="authority">Issuing Authority *</Label>
                <Input
                  id="authority"
                  placeholder="e.g. Maharashtra Forest Dept."
                  {...register("authority", { required: "Authority is required" })}
                />
                {errors.authority && (
                  <p className="text-xs text-destructive">{errors.authority.message}</p>
                )}
              </div>

              {/* Issue Date */}
              <div className="space-y-1.5">
                <Label htmlFor="issue_date">Issue Date *</Label>
                <Input
                  id="issue_date"
                  type="date"
                  {...register("issue_date", { required: "Issue date is required" })}
                />
                {errors.issue_date && (
                  <p className="text-xs text-destructive">{errors.issue_date.message}</p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <Label htmlFor="status">Status *</Label>
                <select
                  id="status"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring text-foreground"
                  {...register("status", { required: true })}
                >
                  {PERMIT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Success message */}
            {successId && (
              <Alert variant="success">
                <AlertDescription className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Permit <strong>{successId}</strong> submitted successfully.
                </AlertDescription>
              </Alert>
            )}

            {/* API error */}
            {mutation.isError && (
              <Alert variant="destructive">
                <AlertDescription className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {isDuplicate
                    ? `Permit ID already exists. Choose a different ID.`
                    : apiErrorMsg}
                </AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                "Submit Permit"
              )}
            </Button>

          </form>
        </CardContent>
      </Card>

    </div>
  );
}
