import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import Analytics from "@/pages/Analytics";
import Login from "@/pages/Login";
import AuthorityHome from "@/pages/AuthorityHome";
import AddPermit from "@/pages/AddPermit";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>

        {/* Public */}
        <Route path="/"          element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/login"     element={<Login />} />

        {/* Authority-only */}
        <Route element={<ProtectedRoute />}>
          <Route path="/authority"            element={<AuthorityHome />} />
          <Route path="/authority/add-permit" element={<AddPermit />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Route>
    </Routes>
  );
}
