import { BACKEND_URL } from "../../chat/constants";
import { LeadFormData } from "../types";
import { logger } from "@/utils/logger";

/**
 * Saves lead information
 */
export async function saveLead(
  chatId: string | null | undefined,
  widgetKey: string,
  sessionId: string,
  leadData: LeadFormData
): Promise<{ ok: boolean; error?: string; chatId?: string }> {
  try {
    const payload: Record<string, string> = {
      widgetKey,
      sessionId,
      fullName: leadData.fullName,
    };

    if (chatId) {
      payload.chatId = chatId;
    }
    if (leadData.userId) {
      payload.userId = leadData.userId;
    }
    if (leadData.phone) {
      payload.phone = leadData.phone;
    }

    const res = await fetch(`${BACKEND_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const body = await res.json().catch(() => null);

    if (!res.ok) {
      const errorMessage =
        body?.message || body?.error || "Failed to save lead information";

      // If lead already exists, treat it as success
      if (errorMessage.includes("Lead already exists")) {
        return { ok: true, chatId: body?.data?.chatId };
      }

      return { ok: false, error: errorMessage };
    }

    return { ok: true, chatId: body?.data?.chatId };
  } catch (err) {
    logger.error("[ChatWidget] Error saving lead:", err);
    return { ok: false, error: "Network error" };
  }
}

