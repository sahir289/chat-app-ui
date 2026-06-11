import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../index";

import { logger } from "@/utils/logger";

export type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
  role: "SUPER_ADMIN" | "ADMIN" | "AGENT";
  isOwner: boolean;
  isSuperAdmin?: boolean;
  avatarUrl?: string | null;
  companyId: string | null;
  companyName?: string | null;
};

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Type for minimal user data stored in localStorage
// Only store id, companyId, role - UI state (isLoading, isAuthenticated) should not be persisted
type StoredAuthData = {
  id: string;
  companyId: string | null;
  role: "SUPER_ADMIN" | "ADMIN" | "AGENT";
};

const getInitialState = (): AuthState => {
  if (typeof window === "undefined") {
    return {
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
    };
  }

  // Read minimal auth data from localStorage
  const storedDataJson = localStorage.getItem("authUser");
  let storedData: StoredAuthData | null = null;

  if (storedDataJson) {
    try {
      storedData = JSON.parse(storedDataJson);
    } catch {
      localStorage.removeItem("authUser");
    }
  }

  // Clean up any old accessToken from localStorage
  localStorage.removeItem("accessToken");

  // Only restore minimal data - full user data will be fetched from /me on app load
  // isAuthenticated is derived from user != null (presence of minimal stored auth indicates potential auth)
  const hasStoredAuth = storedData != null;
  return {
    user: storedData ? {
      id: storedData.id,
      companyId: storedData.companyId,
      role: storedData.role,
      // These will be populated from /me endpoint
      email: "",
      name: null,
      isOwner: false,
      isSuperAdmin: false,
      avatarUrl: null,
      companyName: null,
    } : null,
    accessToken: null, // Always null - token is in cookie
    isAuthenticated: hasStoredAuth, // Derived from presence of minimal stored auth
    isLoading: false, // Always start as false - runtime/UI only
  };
};

const initialState: AuthState = getInitialState();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ accessToken?: string; user: AuthUser }>
    ) => {
      // Validate required fields
      if (!action.payload.user?.id || !action.payload.user?.email || !action.payload.user?.role) {
        logger.error("[authSlice] Invalid user data in setCredentials:", action.payload.user);
        return;
      }

      // Don't store accessToken - it's in HttpOnly cookie
      state.user = action.payload.user;
      state.isAuthenticated = true; // Derived from user != null

      if (typeof window !== "undefined") {
        // Only store minimal user data (id, companyId, role) - no UI state
        const storedData: StoredAuthData = {
          id: action.payload.user.id,
          companyId: action.payload.user.companyId,
          role: action.payload.user.role,
        };
        localStorage.setItem("authUser", JSON.stringify(storedData));
        // Remove accessToken from localStorage if it exists
        localStorage.removeItem("accessToken");
      }
    },
    setUser: (state, action: PayloadAction<AuthUser>) => {
      // Validate required fields
      if (!action.payload?.id || !action.payload?.email || !action.payload?.role) {
        logger.error("[authSlice] Invalid user data in setUser:", action.payload);
        return;
      }

      state.user = action.payload;
      state.isAuthenticated = true; // Derived from user != null
      if (typeof window !== "undefined") {
        // Only store minimal user data (id, companyId, role) - no UI state
        const storedData: StoredAuthData = {
          id: action.payload.id,
          companyId: action.payload.companyId,
          role: action.payload.role,
        };
        localStorage.setItem("authUser", JSON.stringify(storedData));
      }
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;

      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("authUser");
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
      // isLoading is runtime/UI only - don't persist to localStorage
    },
  },
});

export const { setCredentials, setUser, logout, setLoading } = authSlice.actions;

export const selectAuth = (state: RootState) => state.auth;
export const selectUser = (state: RootState) => state.auth.user;
export const selectAccessToken = (state: RootState) => state.auth.accessToken;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectIsLoading = (state: RootState) => state.auth.isLoading;

export default authSlice.reducer;

