import { createContext, useCallback, useState } from "react";
import type { ReactNode } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Role = "public" | "authority";

interface AuthState {
  role: Role;
  loggedIn: boolean;
  /** Returns true on success, false on wrong credentials. */
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

export const AuthContext = createContext<AuthState>({
  role: "public",
  loggedIn: false,
  login: () => false,
  logout: () => {},
});

// ---------------------------------------------------------------------------
// Hardcoded credentials — mirrors the existing Streamlit app (admin / 1234).
// Replace with a real POST /auth/login call when the backend adds it.
// ---------------------------------------------------------------------------

const CREDENTIALS = { username: "admin", password: "1234" } as const;
const LS_ROLE = "gg_role";
const LS_LOGGED_IN = "gg_logged_in";

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(
    () => (localStorage.getItem(LS_ROLE) as Role | null) ?? "public",
  );
  const [loggedIn, setLoggedIn] = useState<boolean>(
    () => localStorage.getItem(LS_LOGGED_IN) === "true",
  );

  const login = useCallback((username: string, password: string): boolean => {
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      setRole("authority");
      setLoggedIn(true);
      localStorage.setItem(LS_ROLE, "authority");
      localStorage.setItem(LS_LOGGED_IN, "true");
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setRole("public");
    setLoggedIn(false);
    localStorage.removeItem(LS_ROLE);
    localStorage.removeItem(LS_LOGGED_IN);
  }, []);

  return (
    <AuthContext.Provider value={{ role, loggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
