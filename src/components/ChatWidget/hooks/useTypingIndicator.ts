import { useRef } from "react";
import { TYPING_INTERVAL_MS } from "../constants";
import { Socket } from "socket.io-client";

type UseTypingIndicatorProps = {
    socketRef: React.RefObject<Socket | null>;
    chatId: string | null;
};

export function useTypingIndicator({ socketRef, chatId }: UseTypingIndicatorProps) {
    const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const isUserTypingRef = useRef(false);

    const handleTyping = (isTyping: boolean) => {
        isUserTypingRef.current = isTyping;

        if (socketRef.current?.connected && chatId) {
            socketRef.current.emit("visitor:typing", { chatId, isTyping });

            if (typingIntervalRef.current) {
                clearInterval(typingIntervalRef.current);
                typingIntervalRef.current = null;
            }

            if (isTyping) {
                typingIntervalRef.current = setInterval(() => {
                    const socket = socketRef.current;
                    const shouldStop =
                        !socket?.connected || !chatId || !isUserTypingRef.current;

                    if (shouldStop) {
                        if (typingIntervalRef.current) {
                            clearInterval(typingIntervalRef.current);
                            typingIntervalRef.current = null;
                        }
                        return;
                    }

                    if (socket && chatId) {
                        socket.emit("visitor:typing", { chatId, isTyping: true });
                    }
                }, TYPING_INTERVAL_MS);
            }
        }
    };

    const stopTyping = () => {
        isUserTypingRef.current = false;
        handleTyping(false);
    };

    return { handleTyping, stopTyping, isUserTypingRef };
}

