"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChatListItem } from "./ChatListItem";
import { useDashboardChats } from "../../hooks/useDashboardChats";
import { formatRelative } from "../../utils/formatTime";

interface InboxPanelProps {
  propertyId: string | null;
}

export const InboxPanel: React.FC<InboxPanelProps> = ({ propertyId }) => {
  const router = useRouter();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const { chats, loading } = useDashboardChats(propertyId);

  const handleChatClick = useCallback((chatId: string) => {
    setSelectedChatId(chatId);
    router.push(`/dashboard/chats?chatId=${chatId}`);
  }, [router]);

  return (
    <div className="h-full min-h-[400px] w-full max-w-[420px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 p-4">
        <h3 className="text-sm font-semibold text-slate-900">Inbox</h3>
        <span className="text-xs text-slate-500">{loading ? "Loading…" : `${chats.length} chats`}</span>
      </div>
      <div className="h-[calc(100%-64px)] overflow-y-auto p-3 space-y-2">
        {chats.length === 0 && !loading ? (
          <div className="p-6 text-center text-sm text-slate-500">No chats yet</div>
        ) : (
          chats.map((chat) => (
            <ChatListItem
              key={chat.id}
              visitorName={chat.sessionId || (chat.visitor?.url ?? 'Visitor')}
              visitorDisplayName={chat.visitorName}
              visitorFullName={chat.visitorFullName ?? chat.lead?.fullName ?? null}
              lastMessage={chat.lastMessage?.text ?? "No messages yet"}
              timeAgo={formatRelative((chat.lastMessage?.createdAt || chat.createdAt) as string)}
              status={chat.status}
              unreadCount={chat.unreadCount ?? 0}
              propertyLabel={undefined}
              active={selectedChatId === chat.id}
              onClick={() => handleChatClick(chat.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
