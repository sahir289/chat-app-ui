export const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
export const TYPING_INTERVAL_MS = 1500; // 1.5 seconds
export const SOCKET_RECONNECTION_DELAY = 1000;
export const SOCKET_RECONNECTION_ATTEMPTS = 5;
export const SOCKET_TIMEOUT = 20000;

export const AUDIO_NOTIFICATION = {
    frequency: 800,
    type: "sine" as OscillatorType,
    duration: 0.2,
    volume: 0.3,
};

export const STORAGE_KEYS = {
    SESSION: (widgetKey?: string) =>
        widgetKey ? `chat_session_${widgetKey}` : "chat_session_demo",
    LEAD_SUBMITTED: (sessionKey: string) => `lead_submitted_${sessionKey}`,
} as const;

export const MESSAGE_PREFIXES = {
    USER: "user-",
    BOT: "bot-",
    AGENT: "agent-",
} as const;

export const SPECIAL_MESSAGE_IDS = {
    THANKS: "thanks-message",
    LEAD_THANKS: "bot-lead-thanks",
} as const;

