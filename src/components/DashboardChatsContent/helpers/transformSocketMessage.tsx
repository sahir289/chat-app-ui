import { DashboardMessage } from "@/components/dashboard/ChatWindow";

// Helper function to transform socket message to DashboardMessage
export default function transformSocketMessage(
    msg: any,
    role: "visitor" | "agent" | "bot"
  ): DashboardMessage {
    const formatTime = (dateString?: string) => {
      if (!dateString) return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return new Date(dateString).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };
  
    const transformAttachments = (attachments: any[] | undefined) => {
      if (!attachments || !Array.isArray(attachments) || attachments.length === 0) {
        return [];
      }
      return attachments.map((att: any) => ({
        id: att.id,
        fileName: att.fileName,
        fileType: att.fileType,
        fileSize: att.fileSize,
        fileUrl: att.fileUrl,
        thumbnailUrl: att.thumbnailUrl,
      }));
    };
  
    return {
      id: msg.id,
      role,
      text: msg.text || "",
      time: formatTime(msg.createdAt),
      createdAt: msg.createdAt,
      editedAt: msg.editedAt,
      attachments: transformAttachments(msg.attachments),
    };
  }