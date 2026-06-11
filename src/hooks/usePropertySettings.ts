import { useEffect, useState } from "react";
import { authGet, authJson } from "@/utils/authClient";

import { logger } from "@/utils/logger";
export type PropertySettings = {
  chatbotName?: string | null;
  chatbotLogo?: string | null;
  launcherButtonColor?: string | null;
  primaryColor?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  welcomeMessage?: string | null;
  position?: string | null;
};

export function usePropertySettings(propertyId: string | null) {
  const [settings, setSettings] = useState<PropertySettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertyId) {
      setSettings(null);
      return;
    }

    const loadSettings = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<any[]>(`/api/properties`);
        if (result.error || !result.data) {
          throw new Error(result.error || "Failed to load settings");
        }
        const found = result.data.find((p: any) => p.id === propertyId);
        if (found) {
          setSettings({
            chatbotName: found.chatbotName || null,
            chatbotLogo: found.chatbotLogo || null,
            launcherButtonColor: found.launcherButtonColor || null,
            primaryColor: found.primaryColor || null,
            backgroundColor: found.backgroundColor || null,
            textColor: found.textColor || null,
            welcomeMessage: found.welcomeMessage || null,
            position: found.position || null,
          });
        }
      } catch (err) {
        logger.error("[usePropertySettings] Failed to load settings", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    void loadSettings();
  }, [propertyId]);

  const saveSettings = async (newSettings: PropertySettings) => {
    if (!propertyId) return false;

    try {
      const result = await authJson(
        `/api/properties/${propertyId}/settings`,
        "PUT",
        newSettings
      );
      if (result.error) {
        throw new Error(result.error || "Failed to save settings");
      }
      setSettings(newSettings);
      return true;
    } catch (err) {
      logger.error("[usePropertySettings] Failed to save settings", err);
      throw err;
    }
  };

  return { settings, loading, error, saveSettings };
}

