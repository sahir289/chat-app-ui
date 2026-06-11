"use client";

import { useEffect, useState, useMemo } from "react";
import { ChatWidget } from "../../components/ChatWidget/ChatPanel";

export const dynamic = 'force-dynamic';

export default function EmbedPage() {
  const [mounted, setMounted] = useState(false);
  
  // Read widgetKey immediately from URL (optimized for faster loading)
  const widgetKey = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    const params = new URLSearchParams(window.location.search);
    return params.get("widgetKey") ?? undefined;
  }, []);
  
  // Set mounted immediately on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const html = document.documentElement;
    const body = document.body;

    const prevHtmlBackground = html.style.background;
    const prevHtmlHeight = html.style.height;
    const prevBodyBackground = body.style.background;
    const prevBodyMargin = body.style.margin;
    const prevBodyHeight = body.style.height;
    const prevBodyOverflow = body.style.overflow;

    html.style.background = "transparent";
    html.style.height = "100%";
    body.style.background = "transparent";
    body.style.margin = "0";
    body.style.height = "100%";
    body.style.overflow = "hidden";

    return () => {
      html.style.background = prevHtmlBackground;
      html.style.height = prevHtmlHeight;
      body.style.background = prevBodyBackground;
      body.style.margin = prevBodyMargin;
      body.style.height = prevBodyHeight;
      body.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div
        className="h-full w-full overflow-hidden bg-transparent"
        style={{
          height: "100dvh",
          width: "100%",
          margin: 0,
          padding: 0,
          position: "relative",
          background: "transparent",
        }}
      />
    );
  }

  return (
    <div
      className="h-full w-full overflow-hidden bg-transparent"
      style={{
        height: "100dvh",
        width: "100%",
        margin: 0,
        padding: 0,
        position: "relative",
        background: "transparent",
      }}
    >
      <ChatWidget widgetKey={widgetKey} />
    </div>
  );
}

