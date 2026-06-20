import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";

/** Convenience hook — avoids importing AuthContext directly in every component. */
export function useAuth() {
  return useContext(AuthContext);
}
