"use client";

import { useEffect } from "react";
import { useToast } from "@/contexts/ToastContext";
import logger from "@/utils/logger";

export function GlobalErrorHandler() {
  const { error: showError } = useToast();

  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      event.preventDefault();
      const errorMessage =
        event.reason?.message ||
        event.reason?.error ||
        String(event.reason) ||
        "An unexpected error occurred";
      showError(errorMessage);
      
      // Log to console only in development
      logger.error("Unhandled promise rejection:", event.reason);
    };

    // Handle uncaught errors
    const handleError = (event: ErrorEvent) => {
      event.preventDefault();
      const errorMessage = event.message || "An unexpected error occurred";
      showError(errorMessage);
      
      // Log to console only in development
      logger.error("Uncaught error:", event.error);
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleError);

    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.removeEventListener("error", handleError);
    };
  }, [showError]);

  return null;
}

