import { useEffect, useState } from "react";
import { authGet } from "@/utils/authClient";

import { logger } from "@/utils/logger";
export type VisitorInfo = {
  url: string | null;
  referrer: string | null;
  userAgent: string | null;
  device: string | null;
  browser: string | null;
  country: string | null;
  ipAddress: string | null;
};

export function useVisitorInfo(chatId: string | null) {
  const [visitorInfo, setVisitorInfo] = useState<VisitorInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chatId) {
      setVisitorInfo(null);
      return;
    }

    let active = true;
    const loadVisitorInfo = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<{ visitor?: VisitorInfo }>(
          `/api/chats/${chatId}`
        );
        if (!active || result.error === "__ABORTED__" || result.error === "__NOT_MODIFIED__") {
          return;
        }
        if (result.error) {
          if (active) {
            setVisitorInfo(null);
          }
          return;
        }
        if (active) {
          setVisitorInfo(result.data?.visitor || null);
        }
      } catch (err) {
        if (!active) {
          return;
        }
        if ((err as any).name !== "AbortError") {
          logger.error("[useVisitorInfo] Failed to load visitor info", err);
          setError(err instanceof Error ? err.message : "Unknown error");
          setVisitorInfo(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadVisitorInfo();

    return () => {
      active = false;
    };
  }, [chatId]);

  return { visitorInfo, loading, error };
}

