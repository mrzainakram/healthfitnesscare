"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "@/lib/api-client";

export type UserProfile = {
  id: string;
  email: string;
  fullName: string;
  dateOfBirth?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  activityLevel: string;
  primaryGoal: string;
  role: string;
  createdAtUtc: string;
  updatedAtUtc: string;
};

type AuthContextValue = {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    email: string;
    password: string;
    fullName: string;
    dateOfBirth?: string | null;
    heightCm?: number | null;
    weightKg?: number | null;
    activityLevel?: string;
    primaryGoal?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "hf_token";
const USER_KEY = "hf_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedToken) {
      setToken(storedToken);
    }
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Failed to parse stored user", error);
      }
    }
    setLoading(false);
  }, []);

  const persistAuth = useCallback((newToken: string, profile: UserProfile) => {
    setToken(newToken);
    setUser(profile);
    if (typeof window !== "undefined") {
      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem(USER_KEY, JSON.stringify(profile));
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    const { data } = await api.get<UserProfile>("/api/users/me");
    setUser(data);
    if (typeof window !== "undefined") {
      localStorage.setItem(USER_KEY, JSON.stringify(data));
    }
  }, [token]);

  useEffect(() => {
    if (token && !user) {
      refreshProfile().catch(() => {
        logout();
      });
    }
  }, [token, user, refreshProfile, logout]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post<{
        userId: string;
        email: string;
        fullName: string;
        token: string;
      }>("/api/auth/login", { email, password });

      const profile = await api.get<UserProfile>("/api/users/me", {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });
      persistAuth(data.token, profile.data);
    },
    [persistAuth]
  );

  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      fullName: string;
      dateOfBirth?: string | null;
      heightCm?: number | null;
      weightKg?: number | null;
      activityLevel?: string;
      primaryGoal?: string;
    }) => {
      const { data } = await api.post<{
        userId: string;
        token: string;
      }>("/api/auth/register", payload);
      const profile = await api.get<UserProfile>("/api/users/me", {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });
      persistAuth(data.token, profile.data);
    },
    [persistAuth]
  );

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, refreshProfile }),
    [user, token, loading, login, register, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

