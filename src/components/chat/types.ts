export type ChatMessage = {
    id: string;
    role: "visitor" | "bot" | "agent";
    message: string;
    // Optional text shown in UI while preserving the actual message payload.
    displayText?: string;
    senderName?: string | null;
    createdAt?: string; // ISO string for time-based validation
    editedAt?: string; // ISO string for edited timestamp
    clientMessageId?: string;
    replyToClientMessageId?: string;
    status?: "pending" | "sent" | "failed" | "uncertain";
    attachments?: Array<{
        id: string;
        fileName: string;
        fileType: string;
        fileSize: number;
        fileUrl: string;
        thumbnailUrl?: string | null;
    }>;
    quickReplies?: Array<{
        id: string;
        label: string;
        message: string;
    }>;
};

export type Section = "about" | "contact" | "services" | "blog" | "general";

/** Past chat row from GET /api/widget/chats */
export type WidgetChatSummary = {
    id: string;
    status: string;
    createdAt: string;
    closedAt: string | null;
};

