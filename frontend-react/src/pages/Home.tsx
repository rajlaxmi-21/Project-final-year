import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Satellite,
  TreePine,
  Shield,
  AlertTriangle,
  MapPin,
  ChevronRight,
  BarChart3,
  Layers,
  Globe,
  TrendingDown,
  CheckCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Footer from "@/components/layout/Footer";
import { api } from "@/api/client";
import { cn } from "@/lib/utils";
import type { DashboardData } from "@/types/api";

// ─── Hero ────────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 text-white">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-green-800/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-emerald-900/30 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-green-500/10 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-screen-xl px-4 py-24 lg:py-32">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:items-center">

          {/* Left — copy */}
          <div className="space-y-8 animate-slide-in-left">
            <Badge
              variant="outline"
              className="border-green-500/40 bg-green-500/10 text-green-300 backdrop-blur-sm"
            >
              <Satellite className="mr-1.5 h-3 w-3" />
              Powered by Sentinel-2 Satellite Imagery
            </Badge>

            <div className="space-y-4">
              <p className="text-base font-semibold uppercase tracking-[0.2em] text-green-400">
                Track · Detect · Protect
              </p>
              <h1 className="text-5xl font-black leading-[1.05] tracking-tight lg:text-6xl xl:text-7xl">
                Save{" "}
                <span className="relative">
                  <span className="relative z-10 text-emerald-400">Green</span>
                  <span className="absolute inset-x-0 bottom-1 h-3 bg-emerald-500/20 -z-0 rounded" />
                </span>
                <br />
                Cover.
                <br />
                <span className="text-white/40">See the Change.</span>
              </h1>
            </div>

            <p className="max-w-md text-lg leading-relaxed text-white/70">
              Monitor urban green cover loss, analyze vegetation change, and verify
              development permits using multi-spectral satellite data and
              machine-learning inference.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="bg-emerald-500 text-white hover:bg-emerald-400 shadow-lg shadow-emerald-900/40 animate-pulse-green"
              >
                <Link to="/analytics">
                  Start Analyzing
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/5 text-white backdrop-blur-sm hover:bg-white/10 hover:border-white/30"
              >
                <Link to="/dashboard">View Dashboard</Link>
              </Button>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-white/40">
              <span className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-green-500" /> PostGIS Spatial DB
              </span>
              <span className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-green-500" /> Random Forest ML
              </span>
              <span className="flex items-center gap-2">
                <Satellite className="h-4 w-4 text-green-500" /> 10-Band Imagery
              </span>
            </div>
          </div>

          {/* Right — hero image */}
          <div className="animate-slide-in-right h-[420px] rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="/images/slider.png"
              alt="Urban satellite view"
              className="w-full h-full object-cover"
            />
          </div>

        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-b from-transparent to-white" />
    </section>
  );
}

// ─── Stats ───────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  loading?: boolean;
  delay?: string;
}

function StatCard({ icon, label, value, sub, loading, delay = "0ms" }: StatCardProps) {
  return (
    <Card
      className={cn(
        "group border-green-100 bg-green-50/50 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-green-200 animate-fade-in-up dark:border-green-900/30 dark:bg-green-950/20 dark:hover:border-green-800/50",
      )}
      style={{ animationDelay: delay }}
    >
      <CardContent className="p-6 space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
          {icon}
        </div>
        {loading ? (
          <>
            <Skeleton className="mx-auto h-8 w-20" />
            <Skeleton className="mx-auto h-4 w-28" />
          </>
        ) : (
          <>
            <p className="text-3xl font-black text-foreground">{value}</p>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            {sub && <p className="text-xs text-muted-foreground/70">{sub}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function StatsSection({ data }: { data: DashboardData | undefined; loading: boolean }) {
  const loading = data === undefined;

  return (
    <section className="bg-white dark:bg-slate-900 py-16">
      <div className="mx-auto max-w-screen-xl px-4">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Live System Data
          </p>
          <h2 className="mt-2 text-3xl font-bold">Platform at a Glance</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            icon={<BarChart3 className="h-6 w-6" />}
            label="Detections Analyzed"
            value={data?.total_reports ?? 0}
            sub="Satellite passes processed"
            loading={loading}
            delay="0ms"
          />
          <StatCard
            icon={<Shield className="h-6 w-6" />}
            label="Active Permits"
            value={data?.active_permits ?? 0}
            sub="Registered in database"
            loading={loading}
            delay="100ms"
          />
          <StatCard
            icon={<AlertTriangle className="h-6 w-6" />}
            label="Illegal Areas Found"
            value={data?.illegal_areas ?? 0}
            sub="Flagged for review"
            loading={loading}
            delay="200ms"
          />
          <StatCard
            icon={<TrendingDown className="h-6 w-6" />}
            label="Est. Green Cover Loss"
            value={`${data?.total_loss ?? 0} m²`}
            sub="Cumulative detected loss"
            loading={loading}
            delay="300ms"
          />
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────

const STEPS = [
  {
    number: "01",
    icon: <MapPin className="h-7 w-7" />,
    title: "Select Your Area",
    description:
      "Draw a rectangle or polygon on the interactive satellite map. The system auto-computes a 4 km × 4 km bounding box and reverse-geocodes the location.",
  },
  {
    number: "02",
    icon: <Satellite className="h-7 w-7" />,
    title: "Satellite Analysis",
    description:
      "GreenGuard fetches before/after Sentinel-2 imagery and runs a Random Forest model over 10 spectral bands — NDVI, NDRE, NDMI, NBR, EVI — to classify vegetation pixel by pixel.",
  },
  {
    number: "03",
    icon: <BarChart3 className="h-7 w-7" />,
    title: "Get Your Report",
    description:
      "See before/after RGB images, a red-overlay urban green cover loss map, permit verification results, and the top illegal polygons ranked by area — all in seconds.",
  },
];

function HowItWorksSection() {
  return (
    <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
      <div className="mx-auto max-w-screen-xl px-4">
        <div className="mb-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Simple Process
          </p>
          <h2 className="mt-2 text-3xl font-bold lg:text-4xl">How GreenGuard Works</h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            From selecting an area to a full urban green cover loss report in three steps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.number}
              className="relative animate-fade-in-up"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              {/* Connector line (hidden on last) */}
              {i < STEPS.length - 1 && (
                <div className="absolute top-8 left-full w-full h-px bg-gradient-to-r from-green-200 to-transparent hidden lg:block -translate-x-4 z-0" />
              )}

              <Card className="relative z-10 h-full border-0 shadow-sm hover:shadow-md transition-shadow duration-300 group">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-start gap-4">
                    <span className="text-5xl font-black text-green-100 leading-none select-none group-hover:text-green-200 transition-colors">
                      {step.number}
                    </span>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                    {step.icon}
                  </div>
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features ────────────────────────────────────────────────────────────────

const URBAN_BULLETS = ["NDVI / NDRE / EVI indices", "Pixel-level vegetation mask", "Change detection over time"];
const PERMIT_BULLETS = ["ST_Intersects spatial join", "80% coverage threshold", "PERMITTED vs ILLEGAL labels"];
const DETECT_BULLETS = ["Random Forest ML model", "Morphological noise cleaning", "GeoJSON polygon export"];

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((b) => (
        <li key={b} className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle className="h-4 w-4 text-primary shrink-0" />
          {b}
        </li>
      ))}
    </ul>
  );
}

function FeaturesSection() {
  return (
    <section className="bg-white dark:bg-slate-900 py-20">
      <div className="mx-auto max-w-screen-xl px-4">
        <div className="mb-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Core Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold lg:text-4xl">Built for Serious Monitoring</h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            Every feature is backed by real geospatial infrastructure — PostGIS, Sentinel-2, and a
            trained ML model.
          </p>
        </div>

        <div className="space-y-20">

          {/* Urban Tree Analysis — text left, image right */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center animate-fade-in-up">
            <div className="space-y-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                <TreePine className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold">Urban Tree Analysis</h3>
              <p className="text-muted-foreground leading-relaxed">
                Track vegetation health over time using multi-spectral indices. Identify shrinking
                green zones, monitor seasonal patterns, and flag areas at risk of permanent loss.
              </p>
              <BulletList items={URBAN_BULLETS} />
            </div>
            <div className="rounded-2xl overflow-hidden shadow-xl h-[380px]">
              <img
                src="/images/satellite.png"
                alt="Satellite view of urban tree cover"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Permit Verification — image left, text right */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center animate-fade-in-up">
            <div className="rounded-2xl overflow-hidden shadow-xl order-last lg:order-first h-[380px]">
              <img
                src="/images/permit.png"
                alt="Permit verification map"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-lg">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold">Permit Verification</h3>
              <p className="text-muted-foreground leading-relaxed">
                Every detected urban green cover loss polygon is automatically cross-referenced against the
                permit database using PostGIS spatial joins. Illegal areas are flagged instantly.
              </p>
              <BulletList items={PERMIT_BULLETS} />
            </div>
          </div>

          {/* Deforestation Detection — full-width card */}
          <Card className="overflow-hidden border-0 shadow-sm animate-fade-in-up">
            <div className="h-1.5 w-full bg-gradient-to-r from-red-500 to-rose-600" />
            <CardContent className="p-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
                <div className="space-y-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg">
                    <AlertTriangle className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold">Urban Green Cover Loss Detection</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    A Random Forest classifier trained on Sentinel-2 imagery detects vegetation
                    loss between two time periods, cleans noise with morphological filters, and
                    extracts GeoJSON polygons.
                  </p>
                  <BulletList items={DETECT_BULLETS} />
                  <Button asChild size="lg" className="mt-2">
                    <Link to="/analytics">
                      Try the Analysis Tool
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    { label: "NDVI", desc: "Normalized Difference Vegetation Index" },
                    { label: "NDRE", desc: "Red Edge-based vegetation index" },
                    { label: "NDMI", desc: "Moisture index for stress detection" },
                    { label: "EVI",  desc: "Enhanced Vegetation Index" },
                  ].map((idx) => (
                    <div key={idx.label} className="rounded-xl border border-border bg-muted/30 p-4 dark:bg-slate-800/60 dark:border-slate-600">
                      <p className="font-bold text-primary text-lg">{idx.label}</p>
                      <p className="text-muted-foreground text-xs mt-1">{idx.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </section>
  );
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────

function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 py-24 text-white">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 h-80 w-80 rounded-full bg-emerald-800/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-green-800/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-screen-xl px-4 text-center">
        <Badge
          variant="outline"
          className="mb-6 border-green-500/40 bg-green-500/10 text-green-300"
        >
          Ready to get started?
        </Badge>

        <h2 className="text-4xl font-black lg:text-5xl">
          Protect your city's
          <br />
          <span className="text-emerald-400">green spaces</span> today.
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-lg text-white/60">
          Draw your area of interest on the satellite map and get a full
          urban green cover loss analysis in minutes.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button
            asChild
            size="lg"
            className="bg-emerald-500 text-white hover:bg-emerald-400 shadow-xl shadow-emerald-900/40 h-12 px-8 text-base"
          >
            <Link to="/analytics">
              Start Analyzing
              <ChevronRight className="ml-1 h-5 w-5" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/20 bg-white/5 text-white hover:bg-white/10 h-12 px-8 text-base"
          >
            <Link to="/dashboard">View Dashboard</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: api.getDashboardData,
  });

  return (
    <>
      <HeroSection />
      <StatsSection data={isLoading ? undefined : data} loading={isLoading} />
      <HowItWorksSection />
      <FeaturesSection />
      <CtaSection />
      <Footer />
    </>
  );
}
