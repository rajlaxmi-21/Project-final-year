import { Link } from "react-router-dom";
import { Leaf, Mail, Phone, MapPin, ExternalLink, Satellite } from "lucide-react";

const NAV_LINKS = [
  { label: "Home",        to: "/" },
  { label: "Dashboard",   to: "/dashboard" },
  { label: "Analytics",   to: "/analytics" },
  { label: "Admin Login", to: "/login" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 -right-20 h-52 w-52 rounded-full bg-emerald-800/20 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-green-800/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-screen-xl px-4 py-8">

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">

          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-lg font-bold">
              <Leaf className="h-5 w-5 text-emerald-400" />
              GreenGuard
            </div>
            <p className="text-sm text-white/55 leading-relaxed">
              Detecting urban green cover loss with Sentinel-2 imagery and ML.
              Track · Detect · Protect.
            </p>
            <a
              href="https://linkedin.com/in/your-profile"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-emerald-400 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              LinkedIn
            </a>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Navigation
            </h4>
            <ul className="space-y-2">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-sm text-white/55 hover:text-emerald-400 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Contact
            </h4>
            <div className="space-y-2 text-sm text-white/55">
              <a
                href="mailto:greenguard.project@gmail.com"
                className="flex items-center gap-2 hover:text-emerald-400 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                greenguard.project@gmail.com
              </a>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                +91 98765 43210
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                Pune, Maharashtra, India
              </p>
            </div>
          </div>

        </div>

        <div className="mt-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        <div className="mt-4 flex flex-col items-center justify-between gap-2 sm:flex-row text-xs text-white/35">
          <span>© 2026 GreenGuard. All rights reserved.</span>
          <span className="flex items-center gap-1.5">
            <Satellite className="h-3 w-3 text-emerald-500/60" />
            Final Year Project · Geospatial AI
          </span>
        </div>

      </div>
    </footer>
  );
}
