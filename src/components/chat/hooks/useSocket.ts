import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { BACKEND_URL } from "../constants";
import { ChatMessage } from "../types";
import logger from "@/utils/logger";

export function useSocket(
    onMessage: (msg: ChatMessage) => void
) {
    const socketRef = useRef<Socket | null>(null);
    const onMessageRef = useRef(onMessage);

    // Keep onMessage ref up to date
    useEffect(() => {
        onMessageRef.current = onMessage;
    }, [onMessage]);

    useEffect(() => {
        if (typeof window === "undefined") return;

        try {
            const socket = io(BACKEND_URL, {
                transports: ["websocket", "polling"],
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionAttempts: 5,
                timeout: 20000,
                forceNew: false,
            });

            socketRef.current = socket;

            socket.on("connect", () => {
                logger.log("[ChatWidget] Connected to backend");
            });

            socket.on("connect_error", (err) => {
                // Suppress common connection errors that are expected
                const errorMessage = err.message || String(err);
                const isExpectedError =
                    errorMessage.includes("xhr poll error") ||
                    errorMessage.includes("websocket error") ||
                    errorMessage.includes("ECONNREFUSED") ||
                    errorMessage.includes("timeout");

                if (!isExpectedError) {
                    logger.warn("[ChatWidget] Connection error:", errorMessage);
                }
                // Prevent error from bubbling up to console if method exists
                if (typeof (err as any).preventDefault === "function") {
                    (err as any).preventDefault();
                }
            });

            socket.on("chat:message", (msg: ChatMessage) => {
                onMessageRef.current(msg);
            });

            return () => {
                if (socketRef.current) {
                    socketRef.current.disconnect();
                    socketRef.current = null;
                }
            };
        } catch (err) {
            logger.error("[ChatWidget] Error initializing socket:", err);
        }
    }, []);

    const sendMessage = (text: string, section: string) => {
        if (socketRef.current?.connected) {
            socketRef.current.emit("chat:message", { text, section });
            return true;
        }
        logger.warn("[ChatWidget] Socket not connected, message not sent");
        return false;
    };

    return { sendMessage };
}

