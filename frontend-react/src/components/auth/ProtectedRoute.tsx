import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

/**
 * Wraps any route that requires the "authority" role.
 * Unauthenticated visitors are redirected to /login.
 * The `replace` prop prevents the login page from appearing in browser history.
 */
export default function ProtectedRoute() {
  const { loggedIn, role } = useAuth();

  if (!loggedIn || role !== "authority") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
