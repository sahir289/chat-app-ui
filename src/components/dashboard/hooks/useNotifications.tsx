"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Socket } from "socket.io-client";
import { ChatSound, getSettingsApi } from "@/utils/authClient";
import { acquireDashboardSocket, releaseDashboardSocket } from "./dashboardSocketManager";

export const DASHBOARD_NOTIFICATION_SETTINGS_EVENT = "dashboard:notification-settings-updated";

export interface NotificationLastMessage {
  id: string;
  text: string;
  senderType: string;
  createdAt: string;
}

export interface NotificationItem {
  chatId: string;
  sessionId: string;
  shortSessionId: string;
  chatUnreadCount: number;
  lastMessage: NotificationLastMessage | null;
  updatedAt: string;
}

interface UnreadUpdateEvent {
  chatId: string;
  sessionId?: string;
  chatUnreadCount?: number;
  unreadCount?: number;
  totalUnreadMessages?: number;
  totalUnreadChats?: number;
  totalUnreadCount?: number;
  lastMessage?: {
    id: string;
    text: string;
    senderType: string;
    createdAt: string;
  } | null;
}

interface UnreadSyncEvent {
  propertyId: string;
  totalUnreadMessages?: number;
  totalUnreadChats?: number;
  totalUnreadCount?: number;
  updates?: UnreadUpdateEvent[];
  chatUnreadCounts?: UnreadUpdateEvent[];
}

interface NotificationsContextValue {
  totalUnreadChats: number;
  totalUnreadMessages: number;
  notifications: NotificationItem[];
  notificationsEnabled: boolean;
  clearChatNotifications: (chatId: string) => void;
  clearAllNotifications: () => void;
  hasUnread: (chatId: string) => boolean;
  getUnreadCount: (chatId: string) => number;
  getChatNotification: (chatId: string) => NotificationItem | null;
  stopSound: () => void;
  setScope: (propertyId: string | null, openChatId?: string | null) => void;
}

interface NotificationState {
  byChatId: Record<string, NotificationItem>;
  totalUnreadChats: number;
  totalUnreadMessages: number;
}

interface NotificationRuntimeSettings {
  notificationsEnabled: boolean;
  chatSound: ChatSound;
  browserAlerts: boolean;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

const EMPTY_STATE: NotificationState = {
  byChatId: {},
  totalUnreadChats: 0,
  totalUnreadMessages: 0,
};

const DEFAULT_RUNTIME_SETTINGS: NotificationRuntimeSettings = {
  notificationsEnabled: true,
  chatSound: ChatSound.PING,
  browserAlerts: true,
};

function normalizeChatSound(chatSound: unknown): ChatSound {
  if (chatSound === ChatSound.CHIME || chatSound === ChatSound.POP || chatSound === ChatSound.PING) {
    return chatSound;
  }
  if (typeof chatSound === "string") {
    const normalized = chatSound.toLowerCase();
    if (normalized === ChatSound.CHIME) return ChatSound.CHIME;
    if (normalized === ChatSound.POP) return ChatSound.POP;
    if (normalized === ChatSound.PING) return ChatSound.PING;
  }
  return ChatSound.PING;
}

function toShortSessionId(sessionId: string): string {
  if (!sessionId) return "Unknown";
  if (sessionId.length <= 16) return sessionId;
  return `${sessionId.slice(0, 10)}...${sessionId.slice(-4)}`;
}

function calcTotals(byChatId: Record<string, NotificationItem>): Pick<NotificationState, "totalUnreadChats" | "totalUnreadMessages"> {
  const notifications = Object.values(byChatId);
  const totalUnreadMessages = notifications.reduce((sum, item) => sum + item.chatUnreadCount, 0);
  return {
    totalUnreadChats: notifications.length,
    totalUnreadMessages,
  };
}

function normalizeUnreadCount(payload: UnreadUpdateEvent): number {
  if (typeof payload.chatUnreadCount === "number") return payload.chatUnreadCount;
  if (typeof payload.unreadCount === "number") return payload.unreadCount;
  return 0;
}

function normalizeUnreadUpdate(payload: UnreadUpdateEvent, previous?: NotificationItem): NotificationItem | null {
  const chatUnreadCount = normalizeUnreadCount(payload);
  const sessionId = payload.sessionId || previous?.sessionId || "Unknown";

  if (!payload.chatId || chatUnreadCount <= 0) {
    return null;
  }

  const normalizedLastMessage = payload.lastMessage
    ? {
        id: payload.lastMessage.id,
        text: payload.lastMessage.text || "",
        senderType: payload.lastMessage.senderType,
        createdAt: payload.lastMessage.createdAt,
      }
    : previous?.lastMessage || null;

  return {
    chatId: payload.chatId,
    sessionId,
    shortSessionId: toShortSessionId(sessionId),
    chatUnreadCount,
    lastMessage: normalizedLastMessage,
    updatedAt: normalizedLastMessage?.createdAt || previous?.updatedAt || new Date().toISOString(),
  };
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<NotificationState>(EMPTY_STATE);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [runtimeSettings, setRuntimeSettings] = useState<NotificationRuntimeSettings>(DEFAULT_RUNTIME_SETTINGS);
  const socketRef = useRef<Socket | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const soundIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const openChatIdRef = useRef<string | null>(null);
  const activeBrowserNotificationsRef = useRef<Set<Notification>>(new Set());
  const runtimeSettingsRef = useRef<NotificationRuntimeSettings>(DEFAULT_RUNTIME_SETTINGS);
  const isPlayingRef = useRef<boolean>(false);
  const totalUnreadMessagesRef = useRef<number>(0);

  const stopSound = useCallback(() => {
    if (soundIntervalRef.current) {
      clearInterval(soundIntervalRef.current);
      soundIntervalRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // Audio element may not be initialized
      }
    }
    isPlayingRef.current = false;
  }, []);

  const playNotificationSound = useCallback(async () => {
    if (!runtimeSettingsRef.current.notificationsEnabled) return;
    if (isPlayingRef.current) return; // Already playing

    try {
      // Create audio element if it doesn't exist
      if (!audioRef.current) {
        audioRef.current = new Audio("/quickSoundNotification.mp3");
        audioRef.current.volume = 0.7; // Set volume to 70%
        audioRef.current.loop = false; // We'll handle looping manually
      }

      const audio = audioRef.current;
      
      // Play the sound
      await audio.play();
      isPlayingRef.current = true;

      // Set up loop: when sound ends, play again if there are still unread messages
      audio.onended = () => {
        // Check if there are still unread messages using ref
        const hasUnread = totalUnreadMessagesRef.current > 0;
        
        if (hasUnread && runtimeSettingsRef.current.notificationsEnabled) {
          // Reset and play again
          audio.currentTime = 0;
          audio.play().catch(() => {
            // If play fails, stop trying
            isPlayingRef.current = false;
          });
        } else {
          // No unread messages, stop playing
          isPlayingRef.current = false;
        }
      };
    } catch {
      // Browser audio restrictions or runtime audio errors should not break notifications.
      isPlayingRef.current = false;
    }
  }, []);

  const startSoundLoop = useCallback(() => {
    if (!runtimeSettingsRef.current.notificationsEnabled) return;
    if (isPlayingRef.current) return; // Already playing
    
    // Start playing the sound
    void playNotificationSound();
  }, [playNotificationSound]);

  const updateSoundState = useCallback((totalUnreadMessages: number) => {
    // Update the ref with current total
    totalUnreadMessagesRef.current = totalUnreadMessages;
    
    if (totalUnreadMessages > 0) {
      // There are unread messages, start playing if not already
      if (!isPlayingRef.current) {
        startSoundLoop();
      }
    } else {
      // No unread messages, stop playing
      stopSound();
    }
  }, [startSoundLoop, stopSound]);

  const clearChatNotifications = useCallback((chatId: string) => {
    setState((prev) => {
      if (!prev.byChatId[chatId]) {
        return prev;
      }

      const nextByChatId = { ...prev.byChatId };
      delete nextByChatId[chatId];
      const totals = calcTotals(nextByChatId);

      // Update sound state based on new total
      updateSoundState(totals.totalUnreadMessages);

      return {
        byChatId: nextByChatId,
        totalUnreadChats: totals.totalUnreadChats,
        totalUnreadMessages: totals.totalUnreadMessages,
      };
    });
  }, [updateSoundState]);

  const setScope = useCallback((nextPropertyId: string | null, openChatId?: string | null) => {
    setPropertyId((prev) => (prev === nextPropertyId ? prev : nextPropertyId));

    const normalizedOpenChatId = openChatId ?? null;
    openChatIdRef.current = normalizedOpenChatId;

    if (normalizedOpenChatId) {
      clearChatNotifications(normalizedOpenChatId);
      stopSound();
    }
  }, [clearChatNotifications, stopSound]);

  const closeBrowserNotifications = useCallback(() => {
    activeBrowserNotificationsRef.current.forEach((browserNotification) => {
      browserNotification.close();
    });
    activeBrowserNotificationsRef.current.clear();
  }, []);

  const clearAllNotifications = useCallback(() => {
    setState(EMPTY_STATE);
    stopSound();
    closeBrowserNotifications();
    updateSoundState(0);
  }, [stopSound, closeBrowserNotifications, updateSoundState]);

  const requestBrowserPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "denied";
    }

    if (Notification.permission !== "default") {
      return Notification.permission;
    }

    try {
      return await Notification.requestPermission();
    } catch {
      return Notification.permission;
    }
  }, []);

  const showBrowserAlert = useCallback(async (notification: NotificationItem) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (!runtimeSettingsRef.current.notificationsEnabled || !runtimeSettingsRef.current.browserAlerts) return;

    const tabFocused =
      typeof document !== "undefined" &&
      document.visibilityState === "visible" &&
      typeof document.hasFocus === "function" &&
      document.hasFocus();
    if (tabFocused) return;

    const permission = await requestBrowserPermission();
    if (permission !== "granted") return;

    const title = `${notification.chatUnreadCount} new ${notification.chatUnreadCount === 1 ? "message" : "messages"}`;
    const body = notification.lastMessage?.text || "New visitor activity";
    const browserNotification = new Notification(title, {
      body,
      tag: `chat-${notification.chatId}`,
    });

    browserNotification.onclick = () => {
      window.focus();
      browserNotification.close();
    };

    browserNotification.onclose = () => {
      activeBrowserNotificationsRef.current.delete(browserNotification);
    };

    activeBrowserNotificationsRef.current.add(browserNotification);
  }, [requestBrowserPermission]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Initialize audio element only if it doesn't exist
    if (!audioRef.current) {
      audioRef.current = new Audio("/quickSoundNotification.mp3");
      audioRef.current.volume = 0.7;
      audioRef.current.loop = false;
    }

    const resumeAudio = () => {
      if (audioRef.current && audioRef.current.paused && isPlayingRef.current) {
        void audioRef.current.play();
      }
    };

    window.addEventListener("pointerdown", resumeAudio, { passive: true });
    window.addEventListener("touchstart", resumeAudio, { passive: true });
    window.addEventListener("keydown", resumeAudio);

    return () => {
      window.removeEventListener("pointerdown", resumeAudio);
      window.removeEventListener("touchstart", resumeAudio);
      window.removeEventListener("keydown", resumeAudio);
      stopSound();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [stopSound]);

  useEffect(() => {
    runtimeSettingsRef.current = runtimeSettings;

    if (!runtimeSettings.notificationsEnabled) {
      stopSound();
      closeBrowserNotifications();
      return;
    }

    if (runtimeSettings.browserAlerts) {
      void requestBrowserPermission();
    } else {
      closeBrowserNotifications();
    }
  }, [runtimeSettings, stopSound, closeBrowserNotifications, requestBrowserPermission]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let active = true;

    const loadSettings = async () => {
      const response = await getSettingsApi();
      if (!active || response.error || !response.data) return;

      setRuntimeSettings({
        notificationsEnabled: response.data.notificationsEnabled !== false,
        chatSound: normalizeChatSound(response.data.chatSound),
        browserAlerts: response.data.browserAlerts !== false,
      });
    };

    void loadSettings();

    const handleSettingsUpdated = (event: Event) => {
      const detail = (event as CustomEvent<Partial<NotificationRuntimeSettings>>).detail;
      if (!detail) return;

      setRuntimeSettings((prev) => ({
        notificationsEnabled:
          typeof detail.notificationsEnabled === "boolean"
            ? detail.notificationsEnabled
            : prev.notificationsEnabled,
        chatSound:
          detail.chatSound !== undefined
            ? normalizeChatSound(detail.chatSound)
            : prev.chatSound,
        browserAlerts:
          typeof detail.browserAlerts === "boolean"
            ? detail.browserAlerts
            : prev.browserAlerts,
      }));
    };

    window.addEventListener(
      DASHBOARD_NOTIFICATION_SETTINGS_EVENT,
      handleSettingsUpdated as EventListener
    );

    return () => {
      active = false;
      window.removeEventListener(
        DASHBOARD_NOTIFICATION_SETTINGS_EVENT,
        handleSettingsUpdated as EventListener
      );
    };
  }, []);

  useEffect(() => {
    setState(EMPTY_STATE);
    totalUnreadMessagesRef.current = 0;
    stopSound();
  }, [propertyId, stopSound]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const socket = acquireDashboardSocket();
    if (!socket) return;

    socketRef.current = socket;
    return () => {
      closeBrowserNotifications();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      releaseDashboardSocket();
    };
  }, [closeBrowserNotifications]);

  useEffect(() => {
    if (!propertyId) {
      stopSound();
      closeBrowserNotifications();
      return;
    }

    const socket = socketRef.current;
    if (!socket) return;

    const joinPropertyRoom = () => {
      socket.emit("chat:join", {
        role: "dashboard",
        propertyId,
      });
    };

    const unreadSyncHandler = (payload: UnreadSyncEvent) => {
      const updates = payload.updates || payload.chatUnreadCounts || [];
      const nextByChatId: Record<string, NotificationItem> = {};

      updates.forEach((update) => {
        const notification = normalizeUnreadUpdate(update);
        if (!notification) return;
        if (notification.chatId === openChatIdRef.current) return;
        nextByChatId[notification.chatId] = notification;
      });

      const totals = calcTotals(nextByChatId);
      setState({
        byChatId: nextByChatId,
        totalUnreadChats: totals.totalUnreadChats,
        totalUnreadMessages: totals.totalUnreadMessages,
      });

      // Update sound state based on total unread messages
      updateSoundState(totals.totalUnreadMessages);
    };

    const unreadUpdatedHandler = (payload: UnreadUpdateEvent) => {
      setState((prev) => {
        const previous = prev.byChatId[payload.chatId];
        const notification = normalizeUnreadUpdate(payload, previous);
        const nextByChatId = { ...prev.byChatId };
    
        let nextNotificationForBrowser: NotificationItem | null = null;
    
        if (!notification || notification.chatId === openChatIdRef.current) {
          delete nextByChatId[payload.chatId];
        } else {
          nextByChatId[notification.chatId] = notification;
          const previousUnreadCount = previous?.chatUnreadCount || 0;
          if (notification.chatUnreadCount > previousUnreadCount) {
            nextNotificationForBrowser = notification;
          }
        }
    
        const totals = calcTotals(nextByChatId);
    
        queueMicrotask(() => {
          updateSoundState(totals.totalUnreadMessages);
    
          if (nextNotificationForBrowser) {
            void showBrowserAlert(nextNotificationForBrowser);
          }
        });
    
        return {
          byChatId: nextByChatId,
          totalUnreadChats: totals.totalUnreadChats,
          totalUnreadMessages: totals.totalUnreadMessages,
        };
      });
    };

    const disconnectHandler = () => {
      stopSound();
      closeBrowserNotifications();
    };

    socket.on("connect", joinPropertyRoom);
    socket.on("unread:counts_sync", unreadSyncHandler);
    socket.on("unread:count_updated", unreadUpdatedHandler);
    socket.on("disconnect", disconnectHandler);

    if (socket.connected) {
      joinPropertyRoom();
    }

    return () => {
      socket.off("connect", joinPropertyRoom);
      socket.off("unread:counts_sync", unreadSyncHandler);
      socket.off("unread:count_updated", unreadUpdatedHandler);
      socket.off("disconnect", disconnectHandler);
    };
  }, [propertyId, updateSoundState, showBrowserAlert, closeBrowserNotifications, stopSound]);

  const notifications = useMemo(
    () =>
      Object.values(state.byChatId).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [state.byChatId]
  );

  const contextValue = useMemo<NotificationsContextValue>(
    () => ({
      totalUnreadChats: state.totalUnreadChats,
      totalUnreadMessages: state.totalUnreadMessages,
      notifications,
      notificationsEnabled: runtimeSettings.notificationsEnabled,
      clearChatNotifications,
      clearAllNotifications,
      hasUnread: (chatId: string) => !!state.byChatId[chatId],
      getUnreadCount: (chatId: string) => state.byChatId[chatId]?.chatUnreadCount || 0,
      getChatNotification: (chatId: string) => state.byChatId[chatId] || null,
      stopSound,
      setScope,
    }),
    [state, notifications, runtimeSettings.notificationsEnabled, clearChatNotifications, clearAllNotifications, stopSound, setScope]
  );

  return (
    <NotificationsContext.Provider value={contextValue}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationsProvider");
  }
  return context;
}
