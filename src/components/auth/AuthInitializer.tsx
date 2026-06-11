"use client";

import { logger } from "@/utils/logger";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setUser, setLoading, logout } from "@/store/slices/authSlice";
import { getCurrentUser } from "@/utils/authClient";
import type { AuthUser } from "@/store/slices/authSlice";

export function AuthInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      // Check if we have minimal auth data in localStorage
      if (typeof window === "undefined") return;

      const storedDataJson = localStorage.getItem("authUser");
      if (!storedDataJson) {
        // No stored auth data, user is not authenticated
        if (!cancelled) dispatch(setLoading(false));
        return;
      }

      try {
        const storedData = JSON.parse(storedDataJson);
        // Only proceed if we have minimal auth data (id, companyId, role)
        if (!storedData?.id || !storedData?.role) {
          if (!cancelled) dispatch(setLoading(false));
          return;
        }

        // Set loading state
        if (!cancelled) dispatch(setLoading(true));

        // Call /me endpoint to get fresh user data
        const result = await getCurrentUser();

        // Check if component was unmounted while waiting
        if (cancelled) return;

        if (result.error || !result.data) {
          // If /me fails, user is not authenticated
          // Use logout action to properly reset state (clears localStorage too)
          dispatch(logout());
          dispatch(setLoading(false));
          return;
        }

        // Replace user state with fresh data from /me
        const freshUser: AuthUser = {
          id: result.data.id,
          email: result.data.email,
          name: result.data.name ?? null,
          role: result.data.role,
          isOwner: result.data.isOwner,
          isSuperAdmin: result.data.isSuperAdmin ?? false,
          avatarUrl: result.data.avatarUrl ?? null,
          companyId: result.data.companyId,
          companyName: result.data.companyName ?? null,
        };

        dispatch(setUser(freshUser));
        dispatch(setLoading(false));
      } catch (error) {
        // Check if component was unmounted
        if (cancelled) return;

        // Error parsing localStorage or calling /me
        logger.error("Auth initialization error:", error);
        // Use logout action to properly reset state (clears localStorage too)
        dispatch(logout());
        dispatch(setLoading(false));
      }
    };

    void initializeAuth();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // This component doesn't render anything
  return null;
}

