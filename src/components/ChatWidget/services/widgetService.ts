import { BACKEND_URL } from "../../chat/constants";
import { WidgetSettings } from "../types";
import { logger } from "@/utils/logger";

const isApiSuccess = (body: any): boolean => {
  return Boolean(body?.ok ?? body?.success);
};

/**
 * Fetches widget settings from the API
 */
export async function fetchWidgetSettings(
  widgetKey: string
): Promise<WidgetSettings | null> {
  try {
    const res = await fetch(
      `${BACKEND_URL}/api/properties/widget/${widgetKey}/settings`,
    );
    if (res.ok) {
      const body = await res.json();
      if (isApiSuccess(body) && body.data) {
        return body.data;
      }
    }
  } catch (err) {
    logger.error("[ChatWidget] Error loading widget settings:", err);
  }
  return null;
}

