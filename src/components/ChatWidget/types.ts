import { Section } from "../chat/types";

export type ChatWidgetProps = {
    widgetKey?: string;
};

export type ChatStatus = "ACTIVE" | "CLOSED" | "ARCHIVED" | "WAITING";

export type WidgetSettings = {
    chatbotName?: string | null;
    chatbotLogo?: string | null;
    launcherButtonColor?: string | null;
    primaryColor?: string | null;
    backgroundColor?: string | null;
    textColor?: string | null;
    leftMessageBackgroundColor?: string | null;
    leftMessageTextColor?: string | null;
    rightMessageBackgroundColor?: string | null;
    rightMessageTextColor?: string | null;
    welcomeMessage?: string | null;
    position?: string | null;
    isPro?: boolean;
    aiEnabled?: boolean;
    removeBranding?: boolean;
    faqs?: Array<{ id: string; question: string; answer: string }>;
    quickReplies?: Array<{ id: string; label: string; message: string }>;
};

export type VisitorInfo = {
    url: string | null;
    referrer: string | null;
    userAgent: string | null;
    device: string | null;
    browser: string | null;
};

export type DeviceInfo = {
    device: string | null;
    browser: string | null;
};

export type PendingMessage = {
    text: string;
    displayText?: string;
    files?: File[];
};

export type LeadFormData = {
    fullName: string;
    userId?: string;
    phone?: string;
};

export type MessagePayload = {
    text: string;
    senderType: string;
    section: Section;
    chatId?: string;
    widgetKey?: string;
    sessionId?: string;
    url?: string | null;
    referrer?: string | null;
    userAgent?: string | null;
    device?: string;
    browser?: string;
    metadata?: any;
    deferAiReply?: boolean;
    clientMessageId?: string;
};

export type CloseIntent = "resolved" | "end_conversation" | "inactivity";

export const SOCKET_SENDER_TYPES = {
    VISITOR: "VISITOR",
    AGENT: "AGENT",
    BOT: "BOT",
} as const;

export type SocketSenderType =
    (typeof SOCKET_SENDER_TYPES)[keyof typeof SOCKET_SENDER_TYPES];

export type SocketEventData = {
    chatId?: string;
    propertyId?: string;
    sessionId?: string;
    agentId?: string | null;
    available?: boolean;
    isTyping?: boolean;
    socketId?: string;
    senderType?: SocketSenderType;
};

