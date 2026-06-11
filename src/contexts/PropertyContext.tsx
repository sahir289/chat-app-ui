"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from "react";
import { useProperties } from "../hooks/useProperties";
import type { Property } from "../hooks/useProperties";
import { logger } from "@/utils/logger";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/slices/authSlice";
import { acquireDashboardSocket, releaseDashboardSocket } from "@/components/dashboard/hooks/dashboardSocketManager";

interface PropertyContextType {
  selectedPropertyId: string | null;
  setSelectedPropertyId: (id: string | null) => void;
  properties: Property[];
  selectedProperty: Property | null;
  loading: boolean;
  error: string | null;
  refreshProperties: () => Promise<void>;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

const STORAGE_KEY = "dashboard_selected_property_id";

function getStorageKey(companyId: string | null | undefined): string {
  if (!companyId) {
    return `${STORAGE_KEY}:anonymous`;
  }
  return `${STORAGE_KEY}:${companyId}`;
}

export function PropertyProvider({ children }: { children: ReactNode }) {
  const authUser = useAppSelector(selectUser);
  const companyId = authUser?.companyId ?? null;
  const storageKey = useMemo(() => getStorageKey(companyId), [companyId]);
  const [selectedPropertyId, setSelectedPropertyIdState] = useState<string | null>(null);
  const { properties, loading, error, refresh } = useProperties();

  // Keep storage clean from older non-namespaced key.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Reset in-memory selection when company scope changes.
  useEffect(() => {
    setSelectedPropertyIdState(null);
  }, [storageKey]);

  // Persist selected property to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== "undefined" && selectedPropertyId) {
      try {
        localStorage.setItem(storageKey, selectedPropertyId);
      } catch (err) {
        logger.error("[PropertyContext] Error saving to localStorage:", err);
      }
    }
  }, [selectedPropertyId, storageKey]);

  // Set selected property with validation
  const setSelectedPropertyId = useCallback((id: string | null) => {
    if (id === null) {
      setSelectedPropertyIdState(null);
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem(storageKey);
        } catch (err) {
          logger.error("[PropertyContext] Error removing from localStorage:", err);
        }
      }
      return;
    }

    // Validate that the property exists in the properties list
    if (properties.length > 0) {
      const propertyExists = properties.some((p) => p.id === id);
      if (!propertyExists) {
        logger.warn(`[PropertyContext] Property ${id} not found in properties list`);
        // If property doesn't exist, fall back to first property
        if (properties.length > 0) {
          setSelectedPropertyIdState(properties[0].id);
          return;
        }
      }
    }

    setSelectedPropertyIdState(id);
  }, [properties, storageKey]);

  // Auto-select first property if none is selected and properties are loaded
  useEffect(() => {
    if (!selectedPropertyId && properties.length > 0 && !loading) {
      // Check if saved property still exists
      if (typeof window !== "undefined") {
        try {
          const saved = localStorage.getItem(storageKey);
          if (saved && properties.some((p) => p.id === saved)) {
            setSelectedPropertyIdState(saved);
            return;
          }
        } catch {
          // Ignore localStorage errors
        }
      }
      // Otherwise, select first property
      setSelectedPropertyIdState(properties[0].id);
    }
  }, [selectedPropertyId, properties, loading, storageKey]);

  // Handle case when currently selected property is deleted
  useEffect(() => {
    if (selectedPropertyId && !loading && properties.length > 0) {
      const propertyExists = properties.some((p) => p.id === selectedPropertyId);
      if (!propertyExists) {
        logger.warn(`[PropertyContext] Selected property ${selectedPropertyId} was deleted, switching to first available property`);
        // Switch to first available property
        setSelectedPropertyIdState(properties[0].id);
      }
    } else if (selectedPropertyId && !loading && properties.length === 0) {
      // No properties available, clear selection
      logger.warn(`[PropertyContext] Selected property ${selectedPropertyId} was deleted and no properties remain`);
      setSelectedPropertyIdState(null);
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem(storageKey);
        } catch (err) {
          logger.error("[PropertyContext] Error removing from localStorage:", err);
        }
      }
    }
  }, [selectedPropertyId, properties, loading, storageKey]);

  useEffect(() => {
    if (typeof window === "undefined" || !companyId) return;

    const socket = acquireDashboardSocket();
    if (!socket) return;

    const refreshForCompany = (payload: { companyId?: string }) => {
      if (payload?.companyId !== companyId) return;
      void refresh();
    };

    socket.on("company:openai_models_updated", refreshForCompany);
    socket.on("company:pro_status_updated", refreshForCompany);

    return () => {
      socket.off("company:openai_models_updated", refreshForCompany);
      socket.off("company:pro_status_updated", refreshForCompany);
      releaseDashboardSocket();
    };
  }, [companyId, refresh]);

  const selectedProperty = properties.find((p) => p.id === selectedPropertyId) || null;

  const contextValue: PropertyContextType = {
    selectedPropertyId,
    setSelectedPropertyId,
    properties,
    selectedProperty,
    loading,
    error,
    refreshProperties: refresh,
  };

  return (
    <PropertyContext.Provider value={contextValue}>
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperty() {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error("useProperty must be used within PropertyProvider");
  }
  return context;
}

