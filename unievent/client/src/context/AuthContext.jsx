import { createContext, useCallback, useEffect, useState } from "react";
import authService from "../services/authService";

export const AuthContext = createContext(null);

/**
 * Wraps the app and exposes { user, role, isLoading, login, logout, refreshUser }.
 * On mount, attempts to fetch the current user via the httpOnly cookie so
 * a page refresh doesn't lose the session (as long as the cookie is valid).
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authService.getMe();
      setUser(data);
    } catch (error) {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      await refreshUser();
      setIsLoading(false);
    })();
  }, [refreshUser]);

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);
    setUser(data);
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const value = {
    user,
    role: user?.role ?? null,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
