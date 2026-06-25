import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polygon,
} from "react-leaflet";
import {
  BarChart3,
  Shield,
  AlertTriangle,
  TrendingDown,
  MapPin,
  TreePine,
  Satellite,
  ClipboardList,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Footer from "@/components/layout/Footer";
import { api } from "@/api/client";
import { cn } from "@/lib/utils";
import "@/lib/leaflet-icons";

// ── Hardcoded data — mirrors Streamlit 1_Dashboard.py ────────────────────────

const ESRI_SATELLITE =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const MONITORED_LOCATIONS = [
  { lat: 18.5204, lon: 73.8567, name: "Shivaji Nagar", status: "Illegal" },
  { lat: 18.5300, lon: 73.8600, name: "Koregaon Park", status: "Legal" },
  { lat: 18.5100, lon: 73.8500, name: "Swargate",      status: "Illegal" },
] as const;

const RECENT = {
  areaDetails: {
    latitude: 18.5204,
    longitude: 73.8567,
    region: "Shivaji Nagar",
    status: "Illegal",
    loss: 120,
  },
  greenCoverLossPoints: [
    { lat: 18.5204, lon: 73.8567 },
    { lat: 18.5210, lon: 73.8575 },
  ],
  illegalPolygon: [
    [18.5204, 73.8567],
    [18.5210, 73.8575],
    [18.5195, 73.8580],
  ] as [number, number][],
};

// ── Sub-components ─────────────────────────────────────────────────────────────

type TabId = "details" | "defMap" | "illegal";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: "details", label: "Area Details",       icon: <MapPin className="h-3.5 w-3.5" /> },
  { id: "defMap",  label: "Green Cover Loss Map",  icon: <TreePine className="h-3.5 w-3.5" /> },
  { id: "illegal", label: "Illegal Polygons",   icon: <AlertTriangle className="h-3.5 w-3.5" /> },
];

function KpiCard({
  icon,
  label,
  value,
  subtitle,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  subtitle?: string;
  delay: number;
}) {
  return (
    <Card
      className="animate-fade-in-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            {icon}
          </div>
        </div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
        {subtitle && (
          <p className="text-xs text-muted-foreground/70 mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

function AreaDetailsTab() {
  const d = RECENT.areaDetails;
  const rows = [
    ["Region",    d.region],
    ["Latitude",  d.latitude.toFixed(4) + "°"],
    ["Longitude", d.longitude.toFixed(4) + "°"],
    ["Status",    d.status],
    ["Green Cover Loss", `${d.loss} m²`],
  ] as const;

  return (
    <div className="space-y-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between py-2 border-b last:border-0">
          <span className="text-sm text-muted-foreground">{k}</span>
          <span
            className={cn(
              "text-sm font-medium",
              k === "Status" && v === "Illegal" ? "text-destructive" : "",
            )}
          >
            {v}
          </span>
        </div>
      ))}
    </div>
  );
}

function GreenCoverLossMapTab() {
  return (
    <div className="h-72 rounded-lg overflow-hidden border">
      <MapContainer
        center={[18.5204, 73.8567]}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url={ESRI_SATELLITE} attribution="Esri" />
        {RECENT.greenCoverLossPoints.map((p) => (
          <Circle
            key={`${p.lat}-${p.lon}`}
            center={[p.lat, p.lon]}
            radius={60}
            pathOptions={{ color: "#dc2626", fillColor: "#ef4444", fillOpacity: 0.5 }}
          />
        ))}
      </MapContainer>
    </div>
  );
}

function IllegalPolygonsTab() {
  return (
    <div className="h-72 rounded-lg overflow-hidden border">
      <MapContainer
        center={[18.5200, 73.8574]}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url={ESRI_SATELLITE} attribution="Esri" />
        <Polygon
          positions={RECENT.illegalPolygon}
          pathOptions={{
            color: "#dc2626",
            fillColor: "#ef4444",
            fillOpacity: 0.4,
            weight: 2,
          }}
        />
      </MapContainer>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabId>("details");

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: api.getDashboardData,
    staleTime: 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const kpis = [
    {
      icon: <BarChart3 className="h-5 w-5" />,
      label: "Total Reports",
      value: data?.total_reports ?? 0,
      subtitle: "Urban green cover loss events",
      delay: 0,
    },
    {
      icon: <Shield className="h-5 w-5" />,
      label: "Active Permits",
      value: data?.active_permits ?? 0,
      subtitle: "Registered in system",
      delay: 100,
    },
    {
      icon: <AlertTriangle className="h-5 w-5" />,
      label: "Illegal Areas",
      value: data?.illegal_areas ?? 0,
      subtitle: "Flagged for review",
      delay: 200,
    },
    {
      icon: <TrendingDown className="h-5 w-5" />,
      label: "Total Loss",
      value: data ? `${(data.total_loss / 1_000_000).toFixed(2)} km²` : "0 km²",
      subtitle: "Estimated green cover",
      delay: 300,
    },
  ];

  return (
    <>
    <div className="mx-auto max-w-screen-xl px-4 py-8 space-y-10">

      {/* Header */}
      <div>
        <Badge variant="secondary" className="mb-2">Live Data</Badge>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-7 w-7" />
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Real-time urban green cover loss monitoring across all tracked regions
        </p>
      </div>

      {/* KPI row */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.label} {...kpi} />
          ))}
        </div>
      )}

      {/* Satellite Map — Monitored Regions */}
      <section>
        <CardHeader className="px-0 pt-0">
          <CardTitle className="flex items-center gap-2">
            <Satellite className="h-5 w-5" />
            Monitored Regions
            <Badge variant="outline" className="ml-2 text-xs">Pune, Maharashtra</Badge>
          </CardTitle>
        </CardHeader>
        <div className="h-[480px] w-full rounded-xl overflow-hidden border shadow-sm">
          <MapContainer
            center={[18.52, 73.86]}
            zoom={13}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url={ESRI_SATELLITE} attribution="Tiles © Esri" />
            {MONITORED_LOCATIONS.map((loc) => (
              <Marker key={loc.name} position={[loc.lat, loc.lon]}>
                <Popup>
                  <div className="text-sm">
                    <strong>{loc.name}</strong>
                    <br />
                    <span
                      className={
                        loc.status === "Illegal" ? "text-red-600" : "text-green-600"
                      }
                    >
                      {loc.status === "Illegal" ? "! Illegal" : "✓ Legal"}
                    </span>
                    <br />
                    <span className="text-gray-500 dark:text-slate-400 text-xs">
                      {loc.lat}, {loc.lon}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </section>

      {/* Recent Analysis Tabs */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <ClipboardList className="h-5 w-5" />
          Recent Analysis
        </h2>
        <Card>
          <CardContent className="p-0">
            {/* Tab bar */}
            <div className="flex border-b border-border px-4">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-4">
              {activeTab === "details"  && <AreaDetailsTab />}
              {activeTab === "defMap"   && <GreenCoverLossMapTab />}
              {activeTab === "illegal"  && <IllegalPolygonsTab />}
            </div>
          </CardContent>
        </Card>
      </section>

    </div>
    <Footer />
    </>
  );
}
