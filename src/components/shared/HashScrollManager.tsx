"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import { scrollElementWithLenis } from "@/utils/scrollElementWithLenis";

function scrollHashIntoView(lenis: ReturnType<typeof useLenis>) {
  if (typeof window === "undefined") return;

  const hash = window.location.hash;
  if (!hash) return;

  const targetId = decodeURIComponent(hash.slice(1));
  if (!targetId) return;

  const tryScroll = () => {
    const target = document.getElementById(targetId);
    if (target) scrollElementWithLenis(target, lenis);
  };

  requestAnimationFrame(() => {
    requestAnimationFrame(tryScroll);
  });
  window.setTimeout(tryScroll, 120);
}

export function HashScrollManager() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    let cancelled = false;
    const hash = window.location.hash;
    if (!hash) return;

    const targetId = decodeURIComponent(hash.slice(1));
    if (!targetId) return;

    const tryScroll = () => {
      if (cancelled) return;
      const target = document.getElementById(targetId);
      if (target) scrollElementWithLenis(target, lenis);
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(tryScroll);
    });
    const tId = window.setTimeout(tryScroll, 160);

    return () => {
      cancelled = true;
      window.clearTimeout(tId);
    };
  }, [pathname, lenis]);

  useEffect(() => {
    const handleHashChange = () => {
      scrollHashIntoView(lenis);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [lenis]);

  return null;
}
