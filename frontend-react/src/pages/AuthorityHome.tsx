import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import {
  Shield,
  Leaf,
  Radio,
  CheckCircle,
  FileText,
  BarChart3,
  ScrollText,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Footer from "@/components/layout/Footer";
import { api } from "@/api/client";
import { cn } from "@/lib/utils";

function StatCard({ label, value, icon, className }: {
  label: string; value: string | number; icon: React.ReactNode; className?: string;
}) {
  return (
    <Card className={cn("text-center", className)}>
      <CardContent className="p-6">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
      </CardContent>
    </Card>
  );
}

const PERMIT_ITEMS = [
  { id: "PERMIT-2024-001", status: "Active",   statusClass: "text-green-600 bg-green-50 border-green-200" },
  { id: "PERMIT-2024-042", status: "Pending",  statusClass: "text-amber-600 bg-amber-50 border-amber-200" },
  { id: "PERMIT-2024-089", status: "Rejected", statusClass: "text-red-600 bg-red-50 border-red-200" },
];

export default function AuthorityHome() {
  const { loggedIn } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: api.getDashboardData,
    staleTime: 60_000,
    enabled: loggedIn,
  });

  return (
    <>
    <div className="mx-auto max-w-screen-xl px-4 py-8 space-y-10">

      {/* Header */}
      <section className="text-center space-y-2">
        <Badge variant="secondary" className="mb-2">Authority Control Panel</Badge>
        <h1 className="text-4xl font-bold tracking-tight flex items-center justify-center gap-2">
          <Shield className="h-9 w-9 text-primary" />
          Authority Dashboard
        </h1>
        <p className="flex items-center justify-center gap-1.5 text-lg text-muted-foreground">
          <Leaf className="h-4 w-4 text-green-600" />
          GreenGuard Control Center
        </p>
      </section>

      {/* Live Monitoring Section */}
      <section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Radio className="h-6 w-6 text-green-600" />
              Live Monitoring
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              The GreenGuard system continuously monitors satellite imagery using machine learning
              to detect urban green cover loss events in real time. Our Random Forest classifier processes
              10-band Sentinel-2 imagery to identify changes in green cover with high accuracy.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                "Real-time Sentinel-2 satellite data processing",
                "ML-powered urban green cover loss detection (Random Forest)",
                "Spatial intersection with permit boundaries",
                "Automatic illegal area flagging",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Button asChild>
              <Link to="/analytics">Launch Analysis Tool</Link>
            </Button>
          </div>

          {/* Real image */}
          <div className="rounded-2xl overflow-hidden shadow-xl h-[380px]">
            <img
              src="/images/urbanarea1.png"
              alt="Live satellite monitoring"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Permit Verification Section */}
      <section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
          {/* Real image — left column on desktop */}
          <div className="rounded-2xl overflow-hidden shadow-xl order-last lg:order-first h-[380px]">
            <img
              src="/images/urbanarea2.png"
              alt="Permit verification area"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-blue-600" />
              Permit Verification
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Each permit submitted is stored with its spatial geometry in PostGIS. During analysis,
              the system performs spatial joins between detected urban green cover loss polygons and active
              permit boundaries to classify each event as legal or illegal.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                "PostGIS spatial join for permit boundary checks",
                "Per-polygon legal / illegal classification",
                "Permit status tracking (Approved, Pending, Rejected)",
                "Integrated with ML analysis pipeline",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            {/* Permit list preview */}
            <div className="space-y-2 pt-2">
              {PERMIT_ITEMS.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-white dark:bg-slate-800 px-4 py-2 text-sm font-mono shadow-sm"
                >
                  <span>{p.id}</span>
                  <span className={cn("rounded-full border px-2 py-0.5 text-xs font-semibold", p.statusClass)}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
            <Button asChild variant="outline">
              <Link to="/authority/add-permit">Add New Permit</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Summary Stats */}
      <section>
        <h2 className="text-xl font-bold mb-4">System Summary</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard icon={<BarChart3 className="h-6 w-6" />} label="Total Urban Green Cover Loss Reports" value={data?.total_reports ?? "—"} />
            <StatCard icon={<ScrollText className="h-6 w-6" />} label="Permits in System" value={data?.active_permits ?? "—"} />
            <StatCard icon={<AlertTriangle className="h-6 w-6" />} label="Flagged Illegal Areas" value={data?.illegal_areas ?? "—"} />
          </div>
        )}
      </section>

    </div>
    <Footer />
    </>
  );
}
