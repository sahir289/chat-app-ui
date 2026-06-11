import { io, type Socket } from "socket.io-client";
import { logger } from "@/utils/logger";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export type DashboardSocketAuthPayload = {
  authenticated: boolean;
  companyId: string | null;
};

let sharedDashboardSocket: Socket | null = null;
let sharedDashboardSocketConsumers = 0;

let latestDashboardAuth: DashboardSocketAuthPayload | null = null;
const authSubscribers = new Set<(p: DashboardSocketAuthPayload) => void>();

function broadcastDashboardAuth(payload: DashboardSocketAuthPayload) {
  latestDashboardAuth = payload;
  authSubscribers.forEach((cb) => {
    try {
      cb(payload);
    } catch (err) {
      logger.warn("[dashboard-socket-manager] auth subscriber error", err);
    }
  });
  if (typeof window !== "undefined" && payload.authenticated === false) {
    window.dispatchEvent(
      new CustomEvent<DashboardSocketAuthPayload>("dashboard-socket-unauthenticated", { detail: payload })
    );
  }
}

/** Subscribe to `connection:auth` updates; invokes immediately with last payload if any. */
export function subscribeDashboardSocketAuth(
  cb: (p: DashboardSocketAuthPayload) => void
): () => void {
  authSubscribers.add(cb);
  if (latestDashboardAuth) {
    cb(latestDashboardAuth);
  }
  return () => {
    authSubscribers.delete(cb);
  };
}

function initSharedDashboardSocket(): Socket | null {
  if (typeof window === "undefined") return null;
  if (sharedDashboardSocket) return sharedDashboardSocket;

  try {
    sharedDashboardSocket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      /** Send cookies (access token) on the handshake so the server can populate socket.data.authUser. */
      withCredentials: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity, // Remove limit - keep trying to reconnect
      timeout: 20000,
      forceNew: false,
      autoConnect: true,
    });

    sharedDashboardSocket.on("connect", () => {
      logger.log("[dashboard-socket-manager] connected", sharedDashboardSocket?.id);
    });

    sharedDashboardSocket.on("connection:auth", (payload: DashboardSocketAuthPayload) => {
      broadcastDashboardAuth(payload);
    });

    sharedDashboardSocket.on("disconnect", (reason) => {
      if (reason !== "io client disconnect") {
        logger.log("[dashboard-socket-manager] disconnected", reason);
      }
    });

    sharedDashboardSocket.on("reconnect_attempt", (attemptNumber) => {
      logger.log("[dashboard-socket-manager] Reconnection attempt", attemptNumber);
    });

    sharedDashboardSocket.on("reconnect_failed", () => {
      logger.warn("[dashboard-socket-manager] Reconnection failed - will keep trying");
      // Note: With reconnectionAttempts: Infinity, this should rarely fire
      // But if it does, we log it for monitoring
    });

    sharedDashboardSocket.on("reconnect", (attemptNumber) => {
      logger.log("[dashboard-socket-manager] Reconnected after", attemptNumber, "attempts");
    });

    sharedDashboardSocket.on("connect_error", (err) => {
      const errorMessage = err.message || String(err);
      const isExpectedError =
        errorMessage.includes("xhr poll error") ||
        errorMessage.includes("websocket error") ||
        errorMessage.includes("ECONNREFUSED") ||
        errorMessage.includes("timeout");

      if (!isExpectedError) {
        logger.warn("[dashboard-socket-manager] Connection error:", errorMessage);
      }
      if (typeof (err as any).preventDefault === "function") {
        (err as any).preventDefault();
      }
    });

    sharedDashboardSocket.on("error", (err) => {
      logger.warn("[dashboard-socket-manager] Socket error:", err);
    });

    return sharedDashboardSocket;
  } catch (err) {
    logger.warn("[dashboard-socket-manager] Failed to initialize socket:", err);
    return null;
  }
}

export function acquireDashboardSocket(): Socket | null {
  const socket = initSharedDashboardSocket();
  if (!socket) return null;

  sharedDashboardSocketConsumers += 1;
  return socket;
}

export function releaseDashboardSocket(): void {
  sharedDashboardSocketConsumers = Math.max(0, sharedDashboardSocketConsumers - 1);

  if (sharedDashboardSocket && sharedDashboardSocketConsumers === 0) {
    try {
      sharedDashboardSocket.disconnect();
    } catch (err) {
      logger.warn("[dashboard-socket-manager] disconnect error", err);
    }
    sharedDashboardSocket = null;
    latestDashboardAuth = null;
  }
}
