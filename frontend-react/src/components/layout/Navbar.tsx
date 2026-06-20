import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";
import { Leaf, Sun, Moon } from "lucide-react";

export default function Navbar() {
  const { loggedIn, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-[1001] w-full border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-slate-900/95 dark:supports-[backdrop-filter]:bg-slate-900/80 dark:border-slate-700">
      <div className="mx-auto flex h-14 max-w-screen-xl items-center px-4">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-bold text-primary"
        >
          <Leaf className="h-5 w-5" />
          <span>GreenGuard</span>
        </Link>

        {/* Nav links */}
        <nav className="ml-auto flex items-center gap-1">
          {loggedIn && role === "authority" ? (
            <>
              <Button variant="ghost" asChild>
                <Link to="/authority">Home</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/authority/add-permit">Add Permit</Link>
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/">Home</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/analytics">Analytics</Link>
              </Button>
              <Button asChild>
                <Link to="/login">Admin Login</Link>
              </Button>
            </>
          )}

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-2 flex h-8 w-8 items-center justify-center rounded-full border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {theme === "dark"
              ? <Sun className="h-4 w-4" />
              : <Moon className="h-4 w-4" />
            }
          </button>
        </nav>

      </div>
    </header>
  );
}
