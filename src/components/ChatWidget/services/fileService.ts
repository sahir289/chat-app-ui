import { BACKEND_URL } from "../../chat/constants";
import { ChatMessage } from "../../chat/types";
import { mergeAttachments } from "../utils/messageHelpers";
import { logger } from "@/utils/logger";

const isApiSuccess = (body: any): boolean => {
  return Boolean(body?.ok ?? body?.success);
};

/**
 * Uploads files for a message
 */
export async function uploadFiles(
  messageId: string,
  files: File[],
  chatId: string,
  sessionId: string | null
): Promise<{
  ok: boolean;
  attachments?: any[];
  warnings?: string[];
  error?: string;
}> {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });
  formData.append("messageId", messageId);
  formData.append("chatId", chatId);
  formData.append("sessionId", sessionId || "");

  try {
    // Must match backend `widgetPublicCors` (credentials: false). Visitor auth is
    // messageId/chatId/sessionId in the body — cookies are not required here.
    const res = await fetch(`${BACKEND_URL}/api/attachments/visitor`, {
      method: "POST",
      credentials: "omit",
      body: formData,
    });

    if (res.ok) {
      const body = await res.json().catch(() => null);
      if (isApiSuccess(body)) {
        // Extract attachments from response
        let uploadedAttachments: any[] = [];
        if (body.data?.attachments) {
          uploadedAttachments = Array.isArray(body.data.attachments)
            ? body.data.attachments
            : [body.data.attachments];
        } else if (Array.isArray(body.data)) {
          uploadedAttachments = body.data;
        } else if (body.data && body.data.id) {
          uploadedAttachments = [body.data];
        }

        return {
          ok: true,
          attachments: uploadedAttachments,
          warnings: body.data?.warnings,
        };
      }
    }

    const errorResponse = await res.json().catch(() => ({
      message: "Upload failed",
    }));
    return {
      ok: false,
      error: errorResponse.message || errorResponse.error || "Upload failed",
    };
  } catch (err) {
    logger.error("[ChatWidget] Error uploading files:", err);
    return { ok: false, error: "Network error" };
  }
}

/**
 * Updates a message with uploaded attachments
 */
export function updateMessageWithAttachments(
  messages: ChatMessage[],
  messageId: string,
  newAttachments: any[]
): ChatMessage[] {
  return messages.map((m) => {
    if (m.id === messageId) {
      const formattedAttachments = newAttachments.map((att) => ({
        id: att.id,
        fileName: att.fileName,
        fileType: att.fileType,
        fileSize: att.fileSize,
        fileUrl: att.fileUrl,
        thumbnailUrl: att.thumbnailUrl,
      }));

      return {
        ...m,
        attachments: mergeAttachments(m.attachments || [], formattedAttachments),
      };
    }
    return m;
  });
}

