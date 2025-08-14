/* ===================================
 * AUTHENTICATION PROVIDER
 * ===================================
 * Centralized authentication state management using React Context.
 * Handles login, registration, logout, and token persistence.
 */

import { createContext, useContext, useEffect, useState } from "react";
import { User } from "@shared/schema";
import { getStoredAuth, setStoredAuth, clearStoredAuth, AuthState } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";

/* ===================================
 * TYPE DEFINITIONS
 * ===================================
 */
interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

// Create authentication context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>(getStoredAuth());

  // Query to verify token and get current user
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    enabled: !!authState.token && authState.isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  useEffect(() => {
    if (user && authState.token) {
      setAuthState({ user, token: authState.token, isAuthenticated: true });
      setStoredAuth(user, authState.token);
    }
  }, [user, authState.token]);

  const login = async (email: string, password: string) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const { user, token } = await response.json();
    setAuthState({ user, token, isAuthenticated: true });
    setStoredAuth(user, token);
  };

  const register = async (userData: any) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Registration failed");
    }

    const { user, token } = await response.json();
    setAuthState({ user, token, isAuthenticated: true });
    setStoredAuth(user, token);
  };

  const logout = () => {
    clearStoredAuth();
    setAuthState({ user: null, token: null, isAuthenticated: false });
    // Force a page reload to ensure clean state
    window.location.href = '/';
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
