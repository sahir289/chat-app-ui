import { useState, useEffect, useRef, useCallback } from "react";
import { Section } from "../../chat/types";
import { ChatStatus, WidgetSettings, PendingMessage } from "../types";
import { useLocalStorage } from "../../chat/hooks/useLocalStorage";
import { getOrCreateSessionId, isLeadSubmitted, regenerateSessionId } from "../utils/storageHelpers";

export function useChatState(widgetKey?: string) {
  const { messages, setMessages, clearMessages } = useLocalStorage(widgetKey);
  const [input, setInput] = useState("");
  const [section, setSection] = useState<Section>("general");
  const [isOpen, setIsOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [needsLeadInfo, setNeedsLeadInfo] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [agentAssigned, setAgentAssigned] = useState(false);
  const [agentId, setAgentId] = useState<string | null>(null);
  const [agentName, setAgentName] = useState<string | null>(null);
  const [agentsAvailable, setAgentsAvailable] = useState<boolean>(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const [pendingFirstMessage, setPendingFirstMessage] = useState<PendingMessage | null>(null);
  const [chatStatus, setChatStatus] = useState<ChatStatus>("ACTIVE");
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [showResolutionPrompt, setShowResolutionPrompt] = useState(false);
  const [isClosingChat, setIsClosingChat] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [widgetSettings, setWidgetSettings] = useState<WidgetSettings | null>(null);
  const [isPro, setIsPro] = useState<boolean>(true);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [typingSenderType, setTypingSenderType] = useState<"AGENT" | "VISITOR" | "BOT" | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevMessagesLengthRef = useRef(0);
  const startingChatRef = useRef(false);

  // Set mounted flag and detect iframe on client side only
  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      setIsInIframe(window.self !== window.top);
    }
  }, []);

  // Generate / load sessionId per widgetKey
  useEffect(() => {
    if (typeof window === "undefined" || !mounted) return;
    const id = getOrCreateSessionId(widgetKey);
    setSessionId(id);
  }, [widgetKey, mounted]);

  const regenerateSession = useCallback(() => {
    const id = regenerateSessionId(widgetKey);
    if (id) setSessionId(id);
  }, [widgetKey]);

  // Check localStorage for lead submission status; show form on first open until submitted
  useEffect(() => {
    if (typeof window === "undefined" || !sessionId) return;
    const submitted = isLeadSubmitted(widgetKey, sessionId);
    if (submitted) {
      setLeadSubmitted(true);
      setNeedsLeadInfo(false);
    } else {
      setLeadSubmitted(false);
      setNeedsLeadInfo(true);
    }
  }, [sessionId, widgetKey]);

  // Initialize widget state
  useEffect(() => {
    if (!mounted) return;
    setIsOpen(isInIframe);
    setIsLoading(false);
  }, [isInIframe, mounted]);

  return {
    // Messages
    messages,
    setMessages,
    clearMessages,
    messagesEndRef,
    prevMessagesLengthRef,

    // Input
    input,
    setInput,
    section,
    setSection,
    selectedFiles,
    setSelectedFiles,

    // UI State
    isOpen,
    setIsOpen,
    showDeleteConfirm,
    setShowDeleteConfirm,
    isLoading,
    mounted,
    isInIframe,

    // Chat State
    sessionId,
    regenerateSession,
    chatId,
    setChatId,
    chatStatus,
    setChatStatus,
    propertyId,
    setPropertyId,

    // Lead State
    needsLeadInfo,
    setNeedsLeadInfo,
    leadSubmitted,
    setLeadSubmitted,
    isFirstMessage,
    setIsFirstMessage,
    pendingFirstMessage,
    setPendingFirstMessage,

    // Agent State
    agentAssigned,
    setAgentAssigned,
    agentId,
    setAgentId,
    agentName,
    setAgentName,
    agentsAvailable,
    setAgentsAvailable,

    // Rating State
    showRatingForm,
    setShowRatingForm,
    ratingSubmitted,
    setRatingSubmitted,
    showResolutionPrompt,
    setShowResolutionPrompt,
    isClosingChat,
    setIsClosingChat,

    // Widget Settings
    widgetSettings,
    setWidgetSettings,
    isPro,
    setIsPro,

    // Typing State
    isTyping,
    setIsTyping,
    typingSenderType,
    setTypingSenderType,

    // Refs
    startingChatRef,
  };
}

