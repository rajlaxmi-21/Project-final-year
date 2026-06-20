import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AppRoutes from "@/routes";

/**
 * QueryClient defaults:
 *  staleTime 30s  — dashboard data doesn't need aggressive refetching
 *  retry 1        — fail fast; analysis errors are not transient
 *  refetchOnWindowFocus false — avoid surprise re-fetches during map interaction
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Provider nesting order:
 *   BrowserRouter  — must wrap everything that uses React Router hooks
 *   QueryClient    — must wrap everything that uses useQuery / useMutation
 *   AuthProvider   — reads localStorage on mount; provides role + login/logout
 *   AppRoutes      — renders the matched route inside AppLayout
 */
export default function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
}
