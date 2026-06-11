"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import type { NotificationItem } from "@/components/dashboard/hooks/useNotifications";
import { Bell, X, ArrowRight, MessageCircle } from "lucide-react";

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  totalUnreadChats: number;
  totalUnreadMessages: number;
  onNotificationClick: (chatId: string) => void;
  /** When set, panel is position:fixed below this element (sidebar / mobile bell). */
  anchorElement: HTMLElement | null;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString();
}

const PANEL_W = 360;
const MARGIN = 8;

export function NotificationDropdown({
  isOpen,
  onClose,
  notifications,
  totalUnreadChats,
  totalUnreadMessages,
  onNotificationClick,
  anchorElement,
}: NotificationDropdownProps) {
  const router = useRouter();
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});

  const updatePosition = useCallback(() => {
    if (!anchorElement || typeof window === "undefined") return;
    const rect = anchorElement.getBoundingClientRect();
    const vw = window.innerWidth;
    let left = rect.right - PANEL_W;
    left = Math.max(MARGIN, Math.min(left, vw - PANEL_W - MARGIN));
    const top = rect.bottom + MARGIN;
    setPanelStyle({ top, left, width: Math.min(PANEL_W, vw - MARGIN * 2) });
  }, [anchorElement]);

  useLayoutEffect(() => {
    if (!isOpen || !anchorElement) return;
    updatePosition();
  }, [isOpen, anchorElement, notifications.length, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => updatePosition();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [isOpen, updatePosition]);

  if (!isOpen) return null;

  const handleClick = (chatId: string) => {
    onNotificationClick(chatId);
    router.push(`/dashboard/chats/${chatId}`);
    onClose();
  };

  const tree = (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Panel */}
      <div
        className="fixed z-50 max-w-[calc(100vw-16px)] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/5 sm:w-[360px]"
        style={panelStyle}
      >

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50">
              <Bell className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-[13.5px] font-bold text-slate-900 leading-tight">Notifications</h3>
              {totalUnreadMessages > 0 && (
                <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                  {totalUnreadChats} chat{totalUnreadChats !== 1 ? "s" : ""} · {totalUnreadMessages} message{totalUnreadMessages !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close notifications"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                <Bell className="h-6 w-6 text-slate-300" />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-slate-600">All caught up</p>
                <p className="mt-0.5 text-[12px] text-slate-400">New visitor messages will appear here</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100/80 py-1">
              {notifications.map((notification) => (
                <button
                  key={`${notification.chatId}-${notification.updatedAt}`}
                  onClick={() => handleClick(notification.chatId)}
                  className="group flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  {/* Avatar */}
                  <div className="relative mt-0.5 shrink-0">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-400 shadow-sm">
                      <MessageCircle className="h-4 w-4 text-white" />
                    </div>
                    {/* Unread dot */}
                    <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5 items-center justify-center">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-70" />
                      <span className="relative h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
                    </span>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold text-blue-600">
                        #{notification.shortSessionId?.toUpperCase() ?? notification.sessionId?.slice(0, 8).toUpperCase()}
                      </span>
                      <span className="shrink-0 text-[10.5px] text-slate-400">
                        {formatTime(notification.lastMessage?.createdAt || notification.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-slate-800">
                      {notification.chatUnreadCount} new {notification.chatUnreadCount === 1 ? "message" : "messages"}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[12px] text-slate-500">
                      {notification.lastMessage?.text || "New visitor activity"}
                    </p>
                  </div>

                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-slate-100 px-4 py-2.5">
            <button
              onClick={() => { router.push("/dashboard/chats"); onClose(); }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[12.5px] font-semibold text-blue-600 transition-colors hover:bg-blue-50"
            >
              View all conversations
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </>
  );

  if (typeof document === "undefined") return null;
  return createPortal(tree, document.body);
}
