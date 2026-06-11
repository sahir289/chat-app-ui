import { useCallback, useEffect, useRef } from "react";
import { ChatStatus } from "../types";
import { INACTIVITY_TIMEOUT_MS } from "../constants";
import { logger } from "@/utils/logger";

type UseInactivityTimerProps = {
  chatStatus: ChatStatus;
  chatId: string | null;
  sessionId: string | null;
  messagesLength: number;
  onInactivity: () => void;
};

export function useInactivityTimer({
  chatStatus,
  chatId,
  sessionId,
  messagesLength,
  onInactivity,
}: UseInactivityTimerProps) {
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(0);

  const startInactivityTimer = useCallback(() => {
    if (chatStatus !== "ACTIVE" || !chatId || !sessionId) return;

    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }

    inactivityTimerRef.current = setTimeout(() => {
      logger.log("[ChatWidget] Inactivity timeout reached, closing chat");
      onInactivity();
    }, INACTIVITY_TIMEOUT_MS);
  }, [chatStatus, chatId, sessionId, onInactivity]);

  const resetTimer = useCallback(() => {
    lastActivityRef.current = Date.now();
    startInactivityTimer();
  }, [startInactivityTimer]);

  useEffect(() => {
    if (chatStatus !== "ACTIVE" || !chatId || !sessionId) {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      return;
    }

    if (messagesLength === 0) {
      return;
    }

    startInactivityTimer();

    const handleUserInteraction = () => {
      resetTimer();
    };

    window.addEventListener("mousedown", handleUserInteraction);
    window.addEventListener("keydown", handleUserInteraction);
    window.addEventListener("scroll", handleUserInteraction);

    return () => {
      window.removeEventListener("mousedown", handleUserInteraction);
      window.removeEventListener("keydown", handleUserInteraction);
      window.removeEventListener("scroll", handleUserInteraction);
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
    };
  }, [chatStatus, chatId, sessionId, messagesLength, resetTimer, startInactivityTimer]);

  return { resetTimer, lastActivityRef };
}

