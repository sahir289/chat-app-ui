"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MessageSquare, SearchX, Boxes } from "lucide-react";
import { ChatListItem } from "@/components/dashboard/ChatListItem";
import { ChatWindow } from "@/components/dashboard/ChatWindow";
import { VisitorInfoModal } from "@/components/dashboard/VisitorInfoModal";
import { useDashboardSocket } from "@/components/dashboard/hooks/useDashboardSocket";
import { useProperty } from "@/contexts/PropertyContext";
import { useDashboardChats } from "@/hooks/useDashboardChats";
import { useChatMessages } from "@/hooks/useChatMessages";
import { useVisitorInfo } from "@/hooks/useVisitorInfo";
import { filterChats, isEffectivelyActiveChat } from "@/utils/filterChats";
import { formatRelative } from "@/utils/formatTime";
import type { DashboardMessage } from "@/components/dashboard/ChatWindow";
import { chatIdsMatch, mergeMessages } from "@/utils/messageMerge";
import { logger } from "@/utils/logger";
import { authGet, authJson, getAuthUser, getCurrentUser } from "@/utils/authClient";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { useNotifications } from "@/components/dashboard/hooks/useNotifications";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import transformSocketMessage from "./helpers/transformSocketMessage";
import getMessageRole from "./helpers/getMessageRole";
import SelectChatPlaceholder from "./SelectChatPlaceholder";

// ─────────────────────────────────────────────────────────────────────────────
// Empty-state helpers
// ─────────────────────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  message: string;
}

function EmptyState({ icon, title, message }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        {icon}
      </div>
      <div>
        <p className="text-[13.5px] font-semibold text-slate-700">{title}</p>
        <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-400">{message}</p>
      </div>
    </div>
  );
}

function NoWorkspaceSelected() {
  return (
    <EmptyState
      icon={<Boxes className="h-7 w-7" />}
      title="No workspace selected"
      message="Select a workspace above to view conversations"
    />
  );
}

function NoChatsYet({ propertyName }: { propertyName?: string | null }) {
  return (
    <EmptyState
      icon={<MessageSquare className="h-7 w-7" />}
      title="No conversations yet"
      message={
        propertyName
          ? `No chats in ${propertyName} yet`
          : "Start a conversation to see it here"
      }
    />
  );
}

function NoChatsFound({ searchQuery }: { searchQuery: string }) {
  return (
    <EmptyState
      icon={<SearchX className="h-7 w-7" />}
      title="No results"
      message={`No chats match "${searchQuery}"`}
    />
  );
}

function ChatWindowSkeleton() {
  return (
    <div className="flex h-full flex-col bg-slate-50/40">
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3">
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-8 w-20 animate-pulse rounded-lg bg-slate-200" />
      </div>
      <div className="flex-1 space-y-3 overflow-hidden p-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={`chat-message-skeleton-${index}`}
            className={`flex ${index % 2 === 0 ? "justify-start" : "justify-end"}`}
          >
            <div className="h-12 w-3/5 max-w-md animate-pulse rounded-2xl bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200/80 bg-white p-4">
        <div className="h-10 w-full animate-pulse rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardChatsContent() {
  const router = useRouter();
  const { selectedPropertyId, selectedProperty } = useProperty();
  const { success: showSuccess, error: showError } = useToast();
  const { confirm } = useConfirmation();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<"online" | "offline">("offline");
  const [isTyping, setIsTyping] = useState(false);
  const [isDeviceInfoOpen, setIsDeviceInfoOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "closed">("all");
  const [onlineChats, setOnlineChats] = useState<Set<string>>(new Set());
  const [currentUserRole, setCurrentUserRole] = useState<
    "SUPER_ADMIN" | "ADMIN" | "AGENT" | null
  >(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [showChatList, setShowChatList] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [assignableAgents, setAssignableAgents] = useState<
    Array<{
      id: string;
      name: string | null;
      email: string;
      availabilityStatus: string;
      currentChats: number;
      maxChats: number;
      hasCapacity: boolean;
      hasPropertyAccess: boolean;
      lastSeen: string | null;
    }>
  >([]);
  const [defaultPropertyAgentId, setDefaultPropertyAgentId] = useState<string | null>(null);
  const [allowUnassign, setAllowUnassign] = useState(true);
  const [loadingAssignableAgents, setLoadingAssignableAgents] = useState(false);
  const [assigningAgent, setAssigningAgent] = useState(false);
  const [optimisticAssignedAgentId, setOptimisticAssignedAgentId] = useState<
    string | null | undefined
  >(undefined);
  const { access, loading: moduleAccessLoading, isPro } = useModuleAccess();
  const isUploadBlockedForFreePlan = !moduleAccessLoading && Boolean(access) && !isPro();
  const isPropertyAiEnabledForPro =
    !moduleAccessLoading && isPro() && selectedProperty?.aiEnabled !== false;

  const [chatRefreshTrigger, setChatRefreshTrigger] = useState(0);
  /** True immediately after socket reports this chat was closed (before inbox refetch). */
  const [chatClosedOptimistic, setChatClosedOptimistic] = useState(false);
  const { chats: allChats, loading: loadingChats } = useDashboardChats(selectedPropertyId, chatRefreshTrigger);
  const {
    messages,
    addMessage,
    setMessages,
    loading: loadingMessages,
    loadingMore,
    hasMore,
    loadMoreMessages,
  } = useChatMessages(activeChatId);
  const { visitorInfo } = useVisitorInfo(activeChatId);
  const { getUnreadCount, hasUnread, clearChatNotifications } = useNotifications();

  const chatsWithRealTimeUnread = useMemo(() => {
    return allChats.map((chat) => {
      const isTrackedInNotifications = hasUnread(chat.id);
      const realTimeUnreadCount = getUnreadCount(chat.id);
      const apiUnreadCount = chat.unreadCount ?? 0;
      if (activeChatId === chat.id) return { ...chat, unreadCount: 0, hasUnread: false };
      const unreadCount = isTrackedInNotifications ? realTimeUnreadCount : apiUnreadCount;
      return { ...chat, unreadCount, hasUnread: unreadCount > 0 };
    });
  }, [allChats, getUnreadCount, hasUnread, activeChatId]);

  const filteredChats = useMemo(
    () => filterChats(chatsWithRealTimeUnread, statusFilter, "", searchQuery),
    [chatsWithRealTimeUnread, statusFilter, searchQuery]
  );

  const tabCounts = useMemo(() => {
    const activeCount = chatsWithRealTimeUnread.filter((c) => isEffectivelyActiveChat(c)).length;
    return {
      all: chatsWithRealTimeUnread.length,
      active: activeCount,
      closed: chatsWithRealTimeUnread.length - activeCount,
    };
  }, [chatsWithRealTimeUnread]);

  const activeChat = useMemo(
    () => chatsWithRealTimeUnread.find((c) => c.id === activeChatId),
    [chatsWithRealTimeUnread, activeChatId]
  );

  const totalUnread = useMemo(
    () => chatsWithRealTimeUnread.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0),
    [chatsWithRealTimeUnread]
  );

  useEffect(() => {
    const onlineSet = new Set<string>();
    allChats.forEach((chat) => { if (chat.isOnline === true) onlineSet.add(chat.id); });
    setOnlineChats(onlineSet);
  }, [allChats]);

  useEffect(() => {
    if (!activeChatId) return;
    if (chatsWithRealTimeUnread.length === 0) { setActiveChatId(null); setShowChatList(true); return; }
    if (!chatsWithRealTimeUnread.some((c) => c.id === activeChatId)) { setActiveChatId(null); setShowChatList(true); }
  }, [chatsWithRealTimeUnread, activeChatId, selectedPropertyId]);

  useEffect(() => {
    setOptimisticAssignedAgentId(undefined);
  }, [activeChatId]);

  useEffect(() => {
    if (!activeChatId) { setActiveStatus("offline"); return; }
    setActiveStatus(onlineChats.has(activeChatId) ? "online" : "offline");
  }, [activeChatId, onlineChats]);

  useEffect(() => {
    setChatClosedOptimistic(false);
  }, [activeChatId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (activeChatId) {
      sessionStorage.setItem("activeChatId", activeChatId);
      window.dispatchEvent(new CustomEvent("activeChatIdChanged", { detail: { chatId: activeChatId } }));
      clearChatNotifications(activeChatId);
    } else {
      sessionStorage.removeItem("activeChatId");
      window.dispatchEvent(new CustomEvent("activeChatIdChanged", { detail: { chatId: null } }));
    }
  }, [activeChatId, clearChatNotifications]);

  useEffect(() => { setMessages([]); }, [activeChatId, setMessages]);

  useEffect(() => {
    if (!selectedPropertyId) {
      setAssignableAgents([]);
      setDefaultPropertyAgentId(null);
      setAllowUnassign(true);
      return;
    }

    let active = true;

    const loadAssignableAgents = async () => {
      try {
        setLoadingAssignableAgents(true);
        const result = await authGet<
          {
            agents: Array<{
              id: string;
              name: string | null;
              email: string;
              availabilityStatus: string;
              currentChats: number;
              maxChats: number;
              hasCapacity: boolean;
              hasPropertyAccess: boolean;
              lastSeen: string | null;
            }>;
            defaultAgentId: string | null;
            allowUnassign: boolean;
          }
        >(`/api/chats/assignable-agents?propertyId=${encodeURIComponent(selectedPropertyId)}`);
        if (!active) return;
        if (result.error || !result.data) {
          throw new Error(result.error || "Failed to load agents");
        }
        setAssignableAgents(result.data.agents || []);
        setDefaultPropertyAgentId(result.data.defaultAgentId ?? null);
        setAllowUnassign(result.data.allowUnassign ?? true);
      } catch (err) {
        if (!active) return;
        logger.error("[dashboard] Failed to load assignable agents", err);
        setAssignableAgents([]);
        setDefaultPropertyAgentId(null);
        setAllowUnassign(true);
      } finally {
        if (active) {
          setLoadingAssignableAgents(false);
        }
      }
    };

    void loadAssignableAgents();

    return () => {
      active = false;
    };
  }, [selectedPropertyId]);

  const previousPropertyIdRef = useRef<string | null>(null);
  useEffect(() => {
    const prev = previousPropertyIdRef.current;
    if (prev === selectedPropertyId) return;
    if (prev !== null && selectedPropertyId !== null) {
      setIsTransitioning(true);
      const clearTimer = setTimeout(() => {
        setActiveChatId(null);
        setMessages([]);
        setActiveStatus("offline");
        setIsTyping(false);
        setOnlineChats(new Set());
        setShowChatList(true);
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("activeChatId");
          window.dispatchEvent(new CustomEvent("activeChatIdChanged", { detail: { chatId: null } }));
        }
      }, 200);
      previousPropertyIdRef.current = selectedPropertyId;
      return () => clearTimeout(clearTimer);
    }
    previousPropertyIdRef.current = selectedPropertyId;
  }, [selectedPropertyId, setMessages]);

  useEffect(() => {
    if (isTransitioning && !loadingChats) {
      let timer: NodeJS.Timeout;
      requestAnimationFrame(() => { timer = setTimeout(() => setIsTransitioning(false), 100); });
      return () => { if (timer) clearTimeout(timer); };
    }
  }, [isTransitioning, loadingChats]);

  useEffect(() => {
    const loadUserRole = async () => {
      try {
        const cachedUser = getAuthUser();
        if (cachedUser?.role) {
          setCurrentUserRole(cachedUser.role);
          setCurrentUserId((cachedUser as any).id ?? null);
          return;
        }
        const result = await getCurrentUser();
        if (result.data) {
          setCurrentUserRole(result.data.role);
          setCurrentUserId((result.data as any).id ?? null);
        }
      } catch (err) {
        logger.error("[dashboard] Failed to load user role:", err);
        setCurrentUserRole("AGENT");
      }
    };
    loadUserRole();
  }, []);

  // Socket handlers
  const handleSocketMessage = useCallback((msg: any) => {
    if (!activeChatId || !chatIdsMatch(msg.chatId, activeChatId)) return;
    addMessage(transformSocketMessage(msg, getMessageRole(msg.senderType)));
  }, [activeChatId, addMessage]);

  const handleVisitorMessage = useCallback((msg: any) => {
    if (!activeChatId || !chatIdsMatch(msg.chatId, activeChatId)) return;
    addMessage(transformSocketMessage(msg, "visitor"));
  }, [activeChatId, addMessage]);

  const handleTyping = useCallback((data: { chatId: string; isTyping: boolean; senderType?: string }) => {
    if (!chatIdsMatch(data.chatId, activeChatId)) return;
    setIsTyping(data.senderType === "VISITOR" ? data.isTyping : false);
  }, [activeChatId]);

  const handleChatUpdated = useCallback(() => setChatRefreshTrigger((prev) => prev + 1), []);
  const handleChatNew = useCallback(() => setChatRefreshTrigger((prev) => prev + 1), []);

  const handleChatClosed = useCallback((data: { chatId: string }) => {
    if (chatIdsMatch(data.chatId, activeChatId)) {
      setActiveStatus("offline");
      setChatClosedOptimistic(true);
    }
    setOnlineChats((prev) => { const next = new Set(prev); next.delete(String(data.chatId)); return next; });
    setChatRefreshTrigger((prev) => prev + 1);
  }, [activeChatId]);

  const handleChatReopened = useCallback((data: { chatId: string }) => {
    if (chatIdsMatch(data.chatId, activeChatId)) {
      setChatClosedOptimistic(false);
    }
    setChatRefreshTrigger((prev) => prev + 1);
  }, [activeChatId]);

  const handleChatAssigned = useCallback((data: { chatId: string; agentId: string | null }) => {
    if (chatIdsMatch(data.chatId, activeChatId)) {
      setOptimisticAssignedAgentId(data.agentId ?? null);
    }
    setChatRefreshTrigger((prev) => prev + 1);
  }, [activeChatId]);

  const handleVisitorStatus = useCallback((data: { chatId: string; status: "online" | "offline" }) => {
    setOnlineChats((prev) => {
      const next = new Set(prev);
      const id = String(data.chatId);
      if (data.status === "online") {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
    if (chatIdsMatch(data.chatId, activeChatId)) setActiveStatus(data.status);
  }, [activeChatId]);

  const handleMessageEdited = useCallback((data: { id: string; chatId: string; text: string; editedAt: string | Date }) => {
    if (!chatIdsMatch(data.chatId, activeChatId)) return;
    setMessages((prev) => prev.map((m) => m.id === data.id ? {
      ...m,
      text: data.text || m.text,
      editedAt: data.editedAt ? (typeof data.editedAt === "string" ? data.editedAt : new Date(data.editedAt).toISOString()) : m.editedAt,
    } : m));
  }, [activeChatId, setMessages]);

  const {
    sendMessage: socketSendMessage,
    sendTyping: socketSendTyping,
    closeChat: socketCloseChat,
    assignAgent: socketAssignAgent,
  } = useDashboardSocket({
    chatId: activeChatId,
    propertyId: selectedPropertyId,
    onMessage: handleSocketMessage,
    onVisitorMessage: handleVisitorMessage,
    onTyping: handleTyping,
    onChatUpdated: handleChatUpdated,
    onChatNew: handleChatNew,
    onChatClosed: handleChatClosed,
    onChatReopened: handleChatReopened,
    onVisitorStatus: handleVisitorStatus,
    onChatAssigned: handleChatAssigned,
    onMessageEdited: handleMessageEdited,
  });

  const handleEditMessage = useCallback(async (messageId: string, text: string) => {
    const result = await authJson<{ text: string; editedAt?: string | Date }>(`/api/messages/${messageId}/edit`, "PATCH", { text });
    if (result.error) throw new Error(result.error);
    if (result.data) {
      setMessages((prev) => prev.map((m) => m.id === messageId ? {
        ...m,
        text: result.data!.text || m.text,
        editedAt: result.data!.editedAt ? (typeof result.data!.editedAt === "string" ? result.data!.editedAt : new Date(result.data!.editedAt).toISOString()) : m.editedAt,
      } : m));
    }
  }, [setMessages]);

  const handleSelectChat = useCallback((id: string) => {
    setActiveChatId(id);
    setShowChatList(false);
    clearChatNotifications(id);
    setChatRefreshTrigger((prev) => prev + 1);
  }, [clearChatNotifications]);

  const chatEnded =
    Boolean(activeChatId && chatClosedOptimistic) ||
    Boolean(
      activeChat &&
        (activeChat.status.toLowerCase() === "closed" ||
          activeChat.status.toLowerCase() === "archived" ||
          activeChat.status.toLowerCase() === "waiting") &&
        !isEffectivelyActiveChat(activeChat)
    );
  const assignmentBlocked =
    chatEnded || activeChat?.status.toLowerCase() === "waiting";

  const handleSend = useCallback(async (text: string, files?: File[]): Promise<string | null> => {
    if (!activeChatId || chatEnded) return null;
    const hasFiles = Array.isArray(files) && files.length > 0;
    if (!hasFiles) {
      const sent = socketSendMessage(text, activeChatId);
      if (sent) return null;
    }
    const tempMessage: DashboardMessage = {
      id: `temp-${Date.now()}`,
      role: "agent",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    addMessage(tempMessage);
    try {
      const result = await authJson<{
        id?: string;
        text?: string;
        createdAt?: string;
        attachments?: any[];
        userMessage?: {
          id: string;
          text: string;
          createdAt: string;
          attachments?: any[];
        };
      }>("/api/messages", "POST", { chatId: activeChatId, text, senderType: "AGENT" });

      if (result.error) {
        throw new Error(result.error);
      }

      const messagePayload = result.data?.userMessage ?? result.data;
      if (messagePayload?.id) {
        const confirmed: DashboardMessage = {
          id: messagePayload.id,
          role: "agent",
          text: messagePayload.text || text,
          time: new Date(messagePayload.createdAt || new Date().toISOString()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          attachments: messagePayload.attachments || [],
        };
        setMessages((prev) => { const withoutTemp = prev.filter((m) => m.id !== tempMessage.id); return mergeMessages(withoutTemp, [confirmed]); });
        return messagePayload.id;
      }
      setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
    } catch (err) {
      logger.error("[dashboard] Failed to send message", err);
      showError(err instanceof Error ? err.message : "Failed to send message");
      setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
    }
    return null;
  }, [activeChatId, chatEnded, socketSendMessage, addMessage, setMessages, showError]);

  const handleEndChat = useCallback(() => { if (activeChatId) socketCloseChat(activeChatId); }, [activeChatId, socketCloseChat]);
  const handleTypingChange = useCallback((typing: boolean) => { if (activeChatId) socketSendTyping(activeChatId, typing); }, [activeChatId, socketSendTyping]);

  const effectiveAssignedAgentId =
    optimisticAssignedAgentId !== undefined
      ? (optimisticAssignedAgentId ?? activeChat?.defaultAgent?.id ?? defaultPropertyAgentId ?? null)
      : activeChat?.effectiveAgentId ?? activeChat?.agentId ?? defaultPropertyAgentId ?? null;
  const effectiveAssignedAgentLabel =
    effectiveAssignedAgentId
      ? (activeChat?.effectiveAgent?.name ||
         activeChat?.effectiveAgent?.email ||
         assignableAgents.find((agent) => agent.id === effectiveAssignedAgentId)?.name ||
         assignableAgents.find((agent) => agent.id === effectiveAssignedAgentId)?.email ||
         null)
      : null;
  const canManageAssignment = currentUserRole === "ADMIN" || currentUserRole === "SUPER_ADMIN";
  const isAgentLockedByAssignment =
    currentUserRole === "AGENT" &&
    Boolean(currentUserId && activeChat?.agentId && activeChat.agentId !== currentUserId);

  const assignmentOptions = useMemo(() => {
    return assignableAgents.map((agent) => ({
      id: agent.id,
      label: agent.name || agent.email,
      availabilityStatus: agent.availabilityStatus,
      currentChats: agent.currentChats,
      maxChats: agent.maxChats,
      hasCapacity: agent.hasCapacity,
      hasPropertyAccess: agent.hasPropertyAccess,
    }));
  }, [assignableAgents]);

  const handleAssignAgent = useCallback(
    async (agentId: string | null) => {
      if (!activeChatId) {
        return;
      }
      if (assignmentBlocked) {
        showError("Only active chats can be assigned");
        return;
      }

      const selectedAgent = assignableAgents.find((agent) => agent.id === agentId);
      if (agentId && selectedAgent && !selectedAgent.hasPropertyAccess) {
        const openTeam = await confirm({
          title: "Property Access Required",
          message: `${selectedAgent.name || selectedAgent.email} does not have access to this property yet. Open Team to grant property access first.`,
          confirmText: "Open Team",
          cancelText: "Close",
          variant: "warning",
        });

        if (openTeam) {
          router.push("/dashboard/team");
        }
        return;
      }

      try {
        setAssigningAgent(true);
        setOptimisticAssignedAgentId(agentId);

        // Prefer socket for real-time assignment; fall back to HTTP for resilience.
        let socketWorked = false;
        try {
          await socketAssignAgent(String(activeChatId), agentId);
          socketWorked = true;
        } catch (socketErr) {
          // Only fall back for connectivity/timeouts; business-rule errors should still surface.
          const msg = socketErr instanceof Error ? socketErr.message : String(socketErr);
          if (msg !== "SOCKET_DISCONNECTED" && msg !== "SOCKET_TIMEOUT") {
            throw socketErr;
          }
        }

        if (!socketWorked) {
          const result = await authJson(`/api/chats/assign`, "POST", {
            chatId: activeChatId,
            agentId,
          });
          if (result.error) {
            throw new Error(result.error);
          }
        }

        setChatRefreshTrigger((prev) => prev + 1);
        showSuccess(agentId ? "Chat assigned successfully" : "Chat unassigned successfully");
      } catch (err) {
        setOptimisticAssignedAgentId(undefined);
        const errorMessage = err instanceof Error ? err.message : "Failed to assign chat";

        if (errorMessage.includes("Agent does not have access to this property")) {
          const selectedAgentLabel = selectedAgent?.name || selectedAgent?.email || "This agent";
          const openTeam = await confirm({
            title: "Property Access Required",
            message: `${selectedAgentLabel} does not have access to this property yet. Open Team to grant property access first.`,
            confirmText: "Open Team",
            cancelText: "Close",
            variant: "warning",
          });

          if (openTeam) {
            router.push("/dashboard/team");
          }
          return;
        }

        logger.error("[dashboard] Failed to assign chat", err);
        showError(errorMessage);
      } finally {
        setAssigningAgent(false);
      }
    },
    [activeChatId, assignmentBlocked, assignableAgents, confirm, router, showError, showSuccess, socketAssignAgent]
  );

  // Render chat list content
  const renderChatListContent = () => {
    if (selectedPropertyId === null || selectedPropertyId === undefined) return <NoWorkspaceSelected />;
    if (loadingChats) {
      return (
        <div className="space-y-2 p-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl p-3">
              <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-100" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/3 animate-pulse rounded-full bg-slate-100" />
                <div className="h-2.5 w-4/5 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (allChats.length === 0) return <NoChatsYet propertyName={selectedProperty?.name} />;
    if (filteredChats.length === 0) return <NoChatsFound searchQuery={searchQuery} />;

    return (
      <div className="px-2 py-2 space-y-0.5">
        {filteredChats.map((chat) => (
          <ChatListItem
            key={chat.id}
            visitorName={chat.sessionId}
            visitorDisplayName={chat.visitorName}
            visitorFullName={chat.visitorFullName ?? chat.lead?.fullName ?? null}
            lastMessage={chat.lastMessage?.text ?? ""}
            timeAgo={
              chat.lastMessage?.createdAt || chat.createdAt
                ? formatRelative((chat.lastMessage?.createdAt || chat.createdAt) as string)
                : "Just now"
            }
            status={chat.status}
            isOnline={onlineChats.has(chat.id)}
            unreadCount={chat.unreadCount ?? 0}
            propertyLabel={selectedProperty?.name}
            assignmentLabel={
              chat.agentId
                ? (chat.agent?.name || chat.agent?.email || chat.effectiveAgent?.name || chat.effectiveAgent?.email)
                : isPropertyAiEnabledForPro
                  ? "AI Assistant"
                  : undefined
            }
            assignmentType={chat.agentId ? "agent" : "ai"}
            active={activeChatId === chat.id}
            onClick={() => handleSelectChat(chat.id)}
            viewHref={`/dashboard/chats/${chat.id}`}
          />
        ))}
      </div>
    );
  };

  return (
    <main className="flex h-full flex-col overflow-hidden bg-slate-50/60">
      <div className="relative flex min-h-0 flex-1 overflow-hidden p-4 sm:p-5">
        {/* Transition overlay */}
        <div
          className={`absolute inset-0 z-20 bg-white/70 backdrop-blur-[2px] pointer-events-none transition-opacity duration-200 ${
            isTransitioning ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {/* ── Chat List Panel ── */}
          <aside
            className={`${
              showChatList ? "flex" : "hidden"
            } sm:flex w-full sm:w-72 md:w-80 lg:w-[340px] shrink-0 flex-col overflow-hidden border-r border-slate-200/80 min-h-0`}
          >
            {/* Panel header */}
            <div className="shrink-0 border-b border-slate-100 px-4 pt-4 pb-3">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-slate-900">Conversations</h2>
                {totalUnread > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white shadow-sm">
                    {totalUnread > 99 ? "99+" : totalUnread}
                  </span>
                )}
              </div>

              {/* Search */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition-all focus-within:border-blue-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search conversations…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-[13px] text-slate-700 outline-none placeholder:text-slate-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-300 text-white transition-colors hover:bg-slate-400"
                    aria-label="Clear search"
                  >
                    <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Status filter tabs */}
              <div className="mt-2.5 flex gap-0.5 rounded-xl bg-slate-100/80 p-0.5">
                {(["all", "active", "closed"] as const).map((tab) => {
                  const isActive = statusFilter === tab;
                  const count = tabCounts[tab];
                  const countColor =
                    isActive
                      ? tab === "active"
                        ? "bg-emerald-100 text-emerald-700"
                        : tab === "closed"
                        ? "bg-slate-200 text-slate-600"
                        : "bg-blue-100 text-blue-700"
                      : "bg-slate-200/60 text-slate-500";
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11.5px] font-semibold capitalize transition-all duration-150 ${
                        isActive
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                      aria-pressed={isActive}
                    >
                      {tab}
                      <span
                        className={`inline-flex min-w-[16px] items-center justify-center rounded-full px-1 py-px text-[9.5px] font-bold leading-none transition-colors ${countColor}`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat list */}
            <div className="flex-1 overflow-y-auto min-h-0 scrollbar-hide">
              {renderChatListContent()}
            </div>
          </aside>

          {/* ── Chat Window Panel ── */}
          <section
            className={`${
              showChatList ? "hidden" : "flex"
            } sm:flex flex-1 flex-col overflow-hidden min-h-0 transition-opacity duration-200 ${
              isTransitioning ? "opacity-30" : "opacity-100"
            }`}
          >
            {activeChatId ? (
              <>
                {loadingMessages ? (
                  <ChatWindowSkeleton />
                ) : (
                  <ChatWindow
                    visitorName={activeChat?.sessionId ?? "Visitor"}
                    visitorDisplayName={activeChat?.visitorName}
                    visitorFullName={activeChat?.visitorFullName ?? activeChat?.lead?.fullName ?? null}
                    propertyName={selectedProperty?.name}
                    status={activeStatus}
                    // For assignment UI we want explicit assignment, with default shown separately.
                    assignedAgentId={activeChat?.agentId ?? null}
                    assignedAgentLabel={effectiveAssignedAgentLabel}
                    defaultAgentId={activeChat?.defaultAgent?.id ?? defaultPropertyAgentId ?? null}
                    defaultAgentLabel={
                      activeChat?.defaultAgent?.name ||
                      activeChat?.defaultAgent?.email ||
                      (defaultPropertyAgentId
                        ? (assignableAgents.find((a) => a.id === defaultPropertyAgentId)?.name ||
                           assignableAgents.find((a) => a.id === defaultPropertyAgentId)?.email ||
                           null)
                        : null)
                    }
                    aiEnabledForUnassigned={isPropertyAiEnabledForPro}
                    assignmentOptions={canManageAssignment ? assignmentOptions : []}
                    onAssignAgent={canManageAssignment ? handleAssignAgent : undefined}
                    assigningAgent={canManageAssignment ? assigningAgent || loadingAssignableAgents : false}
                    assignmentDisabled={canManageAssignment ? assignmentBlocked || loadingAssignableAgents : true}
                    allowUnassign={allowUnassign}
                    messages={messages}
                    onSend={handleSend}
                    isTyping={isTyping}
                    visitorInfo={visitorInfo}
                    onDeviceInfo={() => setIsDeviceInfoOpen(true)}
                    onEndChat={handleEndChat}
                    chatEnded={chatEnded}
                    chatId={activeChatId}
                    onTyping={handleTypingChange}
                    onEditMessage={handleEditMessage}
                    currentUserRole="agent"
                    onBack={() => setShowChatList(true)}
                    onLoadMore={hasMore ? loadMoreMessages : undefined}
                    loadingMore={loadingMore}
                    uploadDisabled={isUploadBlockedForFreePlan}
                    uploadDisabledMessage="Upgrade to Pro plan to upload files"
                    composerDisabled={isAgentLockedByAssignment}
                    composerDisabledMessage="Chat is assigned to another agent. Only the assigned agent can message this visitor."
                  />
                )}
              </>
            ) : (
              <SelectChatPlaceholder />
            )}
          </section>
        </div>
      </div>

      <VisitorInfoModal
        isOpen={isDeviceInfoOpen}
        onClose={() => setIsDeviceInfoOpen(false)}
        visitorInfo={visitorInfo}
      />
    </main>
  );
}
