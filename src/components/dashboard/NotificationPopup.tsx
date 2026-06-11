"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { NotificationItem } from "@/components/dashboard/hooks/useNotifications";
import { X, MessageCircle } from "lucide-react";

interface VisibleNotification extends NotificationItem {
  id: string;
}

interface NotificationPopupProps {
  notifications: NotificationItem[];
  enabled?: boolean;
  onClose: (chatId: string) => void;
}

export function NotificationPopup({ notifications, enabled = true, onClose }: NotificationPopupProps) {
  const router = useRouter();
  const [visibleNotifications, setVisibleNotifications] = useState<VisibleNotification[]>([]);
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const seenKeyRef = useRef<Set<string>>(new Set());
  const popupKeyByIdRef = useRef<Map<string, string>>(new Map());

  const removeVisibleNotification = (notificationId: string) => {
    const timer = timersRef.current.get(notificationId);
    if (timer) { clearTimeout(timer); timersRef.current.delete(notificationId); }
    const dedupeKey = popupKeyByIdRef.current.get(notificationId);
    if (dedupeKey) { seenKeyRef.current.delete(dedupeKey); popupKeyByIdRef.current.delete(notificationId); }
    setVisibleNotifications((prev) => prev.filter((item) => item.id !== notificationId));
  };

  useEffect(() => {
    if (!enabled) {
      setVisibleNotifications([]);
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
      popupKeyByIdRef.current.clear();
      seenKeyRef.current.clear();
      return;
    }

    const latest = notifications[0];
    if (!latest) return;

    const uniqueKey = `${latest.chatId}-${latest.updatedAt}-${latest.chatUnreadCount}`;
    if (seenKeyRef.current.has(uniqueKey)) return;
    seenKeyRef.current.add(uniqueKey);

    const uniqueId = `${uniqueKey}-${Date.now()}`;
    const nextNotification: VisibleNotification = { ...latest, id: uniqueId };
    popupKeyByIdRef.current.set(uniqueId, uniqueKey);

    setVisibleNotifications((prev) => [...prev, nextNotification]);

    const timer = setTimeout(() => removeVisibleNotification(uniqueId), 5000);
    timersRef.current.set(uniqueId, timer);
  }, [notifications, enabled]);

  useEffect(() => {
    const timers = timersRef.current;
    const popupKeyById = popupKeyByIdRef.current;
    const seenKeys = seenKeyRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
      popupKeyById.clear();
      seenKeys.clear();
    };
  }, []);

  const handleClick = (chatId: string, notificationId: string) => {
    removeVisibleNotification(notificationId);
    onClose(chatId);
    router.push(`/dashboard/chats/${chatId}`);
  };

  if (visibleNotifications.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col-reverse gap-2.5">
      {visibleNotifications.map((notification, index) => {
        const shortId = `#${(notification.shortSessionId ?? notification.sessionId?.slice(0, 8) ?? "").toUpperCase()}`;
        return (
          <div
            key={notification.id}
            style={{ animationDelay: `${index * 60}ms` }}
            className="animate-slideIn group w-[300px] cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/15 ring-1 ring-slate-900/5 transition-all hover:-translate-y-0.5 hover:shadow-slate-900/20"
            onClick={() => handleClick(notification.chatId, notification.id)}
          >
            {/* Colored top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-blue-400" />

            <div className="p-3.5">
              {/* Header row */}
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2.5">
                  {/* Icon */}
                  <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-400 shadow-sm">
                    <MessageCircle className="h-4.5 w-4.5 text-white" />
                    {/* Ping */}
                    <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5 items-center justify-center">
                      <span className="absolute h-full w-full animate-ping rounded-full bg-red-400 opacity-70" />
                      <span className="relative h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
                    </span>
                  </div>

                  <div>
                    <p className="text-[12.5px] font-bold text-slate-900 leading-tight">
                      {notification.chatUnreadCount} new {notification.chatUnreadCount === 1 ? "message" : "messages"}
                    </p>
                    <p className="font-mono text-[11px] font-semibold text-blue-600 leading-tight mt-0.5">
                      {shortId}
                    </p>
                  </div>
                </div>

                {/* Dismiss */}
                <button
                  onClick={(e) => { e.stopPropagation(); removeVisibleNotification(notification.id); }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Dismiss"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Message preview */}
              {notification.lastMessage?.text && (
                <p className="line-clamp-2 text-[12px] leading-relaxed text-slate-500 border-t border-slate-100 pt-2.5">
                  {notification.lastMessage.text}
                </p>
              )}

              {/* Click hint */}
              <p className="mt-2 text-[11px] font-medium text-slate-400">
                Click to open conversation →
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
