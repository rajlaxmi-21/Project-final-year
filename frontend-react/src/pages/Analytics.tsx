import { useState, useRef, useCallback, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { MapContainer, TileLayer, Rectangle, useMap } from "react-leaflet";
import {
  Loader2,
  MapPin,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Satellite,
  Map,
  Leaf,
  Ban,
  TrendingDown,
  Calendar,
  FileText,
  Zap,
  CheckCircle,
  TreePine,
  BarChart3,
  ScrollText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { api } from "@/api/client";
import { base64ToPngSrc, formatDate } from "@/lib/utils";
import DrawControl from "@/components/maps/DrawControl";
import type { AnalysisResult, GeoJSONPolygon } from "@/types/api";
import "@/lib/leaflet-icons";

// ── Tile sources ───────────────────────────────────────────────────────────────

const ESRI_SATELLITE =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const ESRI_LABELS =
  "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
const OSM =
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

// ── Helpers ────────────────────────────────────────────────────────────────────

function compute2kmBounds(lat: number, lon: number): [[number, number], [number, number]] {
  const dLat = 1 / 111;
  const dLon = 1 / (111 * Math.cos((lat * Math.PI) / 180));
  return [
    [lat - dLat, lon - dLon],
    [lat + dLat, lon + dLon],
  ];
}

// ── Inner map component: flies to bounds when they change ─────────────────────

function MapController({ bounds }: { bounds: [[number, number], [number, number]] | null }) {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      map.flyToBounds(bounds, { padding: [40, 40], animate: true, duration: 1 });
    }
  }, [bounds, map]);
  return null;
}

// ── Page ───────────────────────────────────────────────────────────────────────

type TileType = "satellite" | "street";

export default function Analytics() {
  const [tileType, setTileType] = useState<TileType>("satellite");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [locationName, setLocationName] = useState("");
  const [bounds, setBounds] = useState<[[number, number], [number, number]] | null>(null);
  const [coordError, setCoordError] = useState("");
  const [showFullReport, setShowFullReport] = useState(false);
  const [timeframe, setTimeframe] = useState(1);
  const resultsRef = useRef<HTMLDivElement>(null);

  const mutation = useMutation({
    mutationFn: ({ lat, lon, timeframe }: { lat: number; lon: number; timeframe: number }) =>
      api.analyzeLocation(lat, lon, timeframe),
    onSuccess: () => {
      setTimeout(
        () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        120,
      );
    },
  });

  // Called by DrawControl after user finishes drawing any shape
  const handleShapeDrawn = useCallback(
    async (center: [number, number], _geometry: GeoJSONPolygon) => {
      const [cLat, cLon] = center;
      setLat(cLat.toFixed(6));
      setLon(cLon.toFixed(6));
      setBounds(compute2kmBounds(cLat, cLon));
      setCoordError("");
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${cLat}&lon=${cLon}&format=json`,
        );
        const data = (await res.json()) as { display_name?: string };
        setLocationName(data.display_name?.split(",")[0] ?? "Unknown Location");
      } catch {
        setLocationName("Unknown Location");
      }
    },
    [],
  );

  // Sets bounding box from manually typed lat/lon
  async function handleLocate() {
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (isNaN(latNum) || isNaN(lonNum)) {
      setCoordError("Enter valid latitude and longitude values.");
      return;
    }
    setCoordError("");
    setBounds(compute2kmBounds(latNum, lonNum));
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latNum}&lon=${lonNum}&format=json`,
      );
      const data = (await res.json()) as { display_name?: string };
      setLocationName(data.display_name?.split(",")[0] ?? "Unknown Location");
    } catch {
      setLocationName("Unknown Location");
    }
  }

  function handleAnalyze() {
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (isNaN(latNum) || isNaN(lonNum)) {
      setCoordError("Enter valid coordinates or draw an area on the map.");
      return;
    }
    setCoordError("");
    setShowFullReport(false);
    mutation.mutate({ lat: latNum, lon: lonNum, timeframe });
  }

  const result: AnalysisResult | undefined = mutation.data;
  const sortedPolygons = result
    ? [...result.illegal_polygons].sort((a, b) => b.area - a.area)
    : [];
  const displayedPolygons = showFullReport ? sortedPolygons : sortedPolygons.slice(0, 5);

  const statCards = result
    ? [
        { icon: <Leaf className="h-6 w-6" />,        label: "Green Cover Loss", value: `${result.total_green_cover_loss_km2} km²` },
        { icon: <Ban className="h-6 w-6" />,          label: "Illegal Area",     value: `${result.illegal_area_km2} km²` },
        { icon: <ScrollText className="h-6 w-6" />,   label: "Legal Loss",       value: `${result.legal_area_km2} km²` },
        { icon: <TrendingDown className="h-6 w-6" />, label: "Legal Patches",    value: result.total_legal_deforestation_count },
      ]
    : [];

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 space-y-6">

      {/* Header */}
      <div>
        <Badge variant="secondary" className="mb-2">ML Analysis</Badge>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Map className="h-7 w-7" />
          Urban Green Cover Loss Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Draw a region on the map to run Sentinel-2 satellite analysis for urban green cover loss
        </p>
      </div>

      {/* Tile switcher */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={tileType === "satellite" ? "default" : "outline"}
          onClick={() => setTileType("satellite")}
          className="flex items-center gap-1.5"
        >
          <Satellite className="h-3.5 w-3.5" />
          Satellite
        </Button>
        <Button
          size="sm"
          variant={tileType === "street" ? "default" : "outline"}
          onClick={() => setTileType("street")}
          className="flex items-center gap-1.5"
        >
          <Map className="h-3.5 w-3.5" />
          Street
        </Button>
      </div>

      {/* 2-col layout: map + location panel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* Map (2/3) */}
        <div className="lg:col-span-2 space-y-2">
          <div className="h-[500px] w-full rounded-xl overflow-hidden border shadow-sm">
            <MapContainer
              center={[22.5937, 78.9629]}
              zoom={5}
              style={{ height: "100%", width: "100%" }}
            >
              {tileType === "satellite" ? (
                <>
                  <TileLayer key="sat"    url={ESRI_SATELLITE} attribution="Esri" />
                  <TileLayer key="labels" url={ESRI_LABELS}    attribution="Esri Labels" />
                </>
              ) : (
                <TileLayer
                  key="osm"
                  url={OSM}
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
              )}
              <DrawControl onShapeDrawn={handleShapeDrawn} />
              {bounds && (
                <>
                  <MapController bounds={bounds} />
                  <Rectangle
                    bounds={bounds}
                    pathOptions={{ color: "#16a34a", weight: 2, fillOpacity: 0.08 }}
                  />
                </>
              )}
            </MapContainer>
          </div>
          <p className="text-xs text-muted-foreground">
            Use the rectangle or polygon tools (top-left toolbar) to draw any shape.
            A 2 km × 2 km analysis window will be placed at its centre.
            Or type coordinates and press <strong>Locate on Map</strong>.
          </p>
        </div>

        {/* Location Panel (1/3) */}
        <Card className="self-start">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4 text-primary" />
              Location Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="loc-name">Location</Label>
              <Input
                id="loc-name"
                placeholder="Draw on map or type name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lat">Latitude</Label>
              <Input
                id="lat"
                placeholder="e.g. 18.5204"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="lon">Longitude</Label>
              <Input
                id="lon"
                placeholder="e.g. 73.8567"
                value={lon}
                onChange={(e) => setLon(e.target.value)}
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full flex items-center gap-2"
              onClick={handleLocate}
            >
              <MapPin className="h-3.5 w-3.5" />
              Locate on Map
            </Button>

            <div className="space-y-1.5">
              <Label htmlFor="timeframe" className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Historical comparison
              </Label>
              <Select
                id="timeframe"
                value={timeframe}
                onChange={(e) => setTimeframe(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6, 9, 12, 15, 18, 21, 24].map((m) => (
                  <option key={m} value={m}>
                    {m < 12
                      ? `${m} month${m > 1 ? "s" : ""} ago`
                      : m === 12
                      ? "1 year ago"
                      : m === 24
                      ? "2 years ago"
                      : `${m / 12} years ago`}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-muted-foreground">
                How far back to fetch the "before" image
              </p>
            </div>

            {coordError && (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5" />
                {coordError}
              </p>
            )}

            <Button
              className="w-full flex items-center gap-2"
              onClick={handleAnalyze}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  Analyze
                </>
              )}
            </Button>

            {mutation.isPending && (
              <p className="text-center text-xs text-muted-foreground leading-relaxed">
                Fetching Sentinel-2 imagery via EC2 and running
                Random Forest inference.
                <br />
                <strong>This can take 1–3 minutes.</strong>
              </p>
            )}

            {mutation.isError && (
              <p className="flex items-start gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                {(mutation.error as Error).message}
              </p>
            )}

            {result && !mutation.isPending && (
              <p className="flex items-center justify-center gap-1.5 text-xs text-green-700 font-medium">
                <CheckCircle className="h-3.5 w-3.5" />
                Analysis complete — see results below
              </p>
            )}
          </CardContent>
        </Card>

      </div>

      {/* ── Results ── */}
      {result && (
        <div ref={resultsRef} className="space-y-10 pt-4 border-t">

          {/* Stat cards */}
          <section>
            <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Analysis Results
            </h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {statCards.map(({ icon, label, value }) => (
                <Card key={label}>
                  <CardContent className="p-5 text-center">
                    <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {icon}
                    </div>
                    <p className="text-xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Before / After */}
          <section>
            <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
              <Satellite className="h-5 w-5" />
              Before vs After
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 font-medium text-sm">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  Before — {formatDate(result.before_date)}
                </p>
                <img
                  src={base64ToPngSrc(result.before_rgb)}
                  alt="Before satellite"
                  className="w-full rounded-xl border shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 font-medium text-sm">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  After — {formatDate(result.after_date)}
                </p>
                <img
                  src={base64ToPngSrc(result.after_rgb)}
                  alt="After satellite"
                  className="w-full rounded-xl border shadow-sm"
                />
              </div>
            </div>
          </section>

          {/* Overlay */}
          <section>
            <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
              <TreePine className="h-5 w-5" />
              Urban Green Cover Loss Map
            </h2>
            <div className="flex justify-center">
              <img
                src={base64ToPngSrc(result.verification_overlay)}
                alt="Urban green cover loss overlay"
                className="max-w-2xl w-full rounded-xl border shadow-sm"
              />
            </div>
          </section>

          {/* Illegal polygons list */}
          {sortedPolygons.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold flex items-center gap-2">
                <Ban className="h-5 w-5 text-destructive" />
                Top Illegal Deforested Areas
              </h2>
              <div className="space-y-3">
                {displayedPolygons.map((poly, idx) => (
                  <Card key={poly.id}>
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-destructive/10 text-xs font-bold text-destructive">
                          {idx + 1}
                        </span>
                        <span className="font-mono text-sm font-semibold">{poly.id}</span>
                      </div>
                      <Badge variant="destructive" className="text-xs">
                        {poly.area.toFixed(4)} km²
                      </Badge>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {poly.centroid[1].toFixed(4)}°,&nbsp;
                        {poly.centroid[0].toFixed(4)}°
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  onClick={() => setShowFullReport((v) => !v)}
                  className="flex items-center gap-2"
                >
                  {showFullReport ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Collapse Report
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" />
                      <ChevronDown className="h-4 w-4" />
                      Generate Full Report
                    </>
                  )}
                </Button>
              </div>
            </section>
          )}

          {sortedPolygons.length === 0 && (
            <section>
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-500" />
                  <p className="font-medium">No illegal polygons detected</p>
                  <p className="text-sm mt-1">
                    All urban green cover loss in this region falls within permitted boundaries.
                  </p>
                </CardContent>
              </Card>
            </section>
          )}

        </div>
      )}

    </div>
  );
}
