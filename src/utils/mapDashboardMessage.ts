import type { DashboardMessage } from "@/components/dashboard/ChatWindow";

const formatTime = (dateString: string): string =>
  new Date(dateString).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

export function mapApiMessageToDashboardMessage(m: Record<string, unknown>): DashboardMessage | null {
  if (!m?.id || typeof m.id !== "string") {
    return null;
  }

  const senderType = typeof m.senderType === "string" ? m.senderType : "";
  const createdAt =
    typeof m.createdAt === "string" ? m.createdAt : new Date().toISOString();

  return {
    id: m.id,
    role:
      senderType === "VISITOR"
        ? "visitor"
        : senderType === "BOT"
          ? "bot"
          : "agent",
    text: typeof m.text === "string" ? m.text : "",
    time: formatTime(createdAt),
    createdAt,
    editedAt: typeof m.editedAt === "string" ? m.editedAt : undefined,
    metadata: m.metadata as DashboardMessage["metadata"],
    buttons: Array.isArray(m.buttons) ? (m.buttons as DashboardMessage["buttons"]) : undefined,
    attachments: Array.isArray(m.attachments)
      ? m.attachments.map((att: Record<string, unknown>) => ({
          id: String(att.id ?? ""),
          fileName: String(att.fileName ?? ""),
          fileType: String(att.fileType ?? ""),
          fileSize: Number(att.fileSize ?? 0),
          fileUrl: typeof att.fileUrl === "string" ? att.fileUrl : "",
          thumbnailUrl: typeof att.thumbnailUrl === "string" ? att.thumbnailUrl : null,
        }))
      : [],
  };
}

export type CursorMessagesResponse = {
  messages: Record<string, unknown>[];
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
};
