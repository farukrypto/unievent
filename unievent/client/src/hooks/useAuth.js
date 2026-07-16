import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

/**
 * Convenience hook to access auth state and actions.
 * Throws early if used outside AuthProvider, to catch setup mistakes fast.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
