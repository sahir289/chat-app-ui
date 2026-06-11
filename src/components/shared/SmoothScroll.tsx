"use client";

import type { LenisOptions } from "lenis";
import { ReactLenis, useLenis } from "lenis/react";
import { frame, useReducedMotion } from "framer-motion";
import { useEffect, type ReactNode } from "react";

import "lenis/dist/lenis.css";

const lenisOptions: LenisOptions = {
  autoRaf: true,
  smoothWheel: true,
  lerp: 0.09,
  wheelMultiplier: 0.92,
  touchMultiplier: 1.15,
  syncTouch: true,
  /** Dashboard (and similar) scroll inside `overflow-y-auto` panes, not the document */
  allowNestedScroll: true,
};

/**
 * Runs Framer Motion's update step on each Lenis tick so scroll-driven motion
 * (`useScroll`, `useTransform`, etc.) stays aligned with smoothed scroll.
 */
function MotionFrameSync() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const onScroll = () => {
      frame.update(() => {}, false, true);
    };

    lenis.on("scroll", onScroll);
    return () => {
      lenis.off("scroll", onScroll);
    };
  }, [lenis]);

  return null;
}

function isActivatableFocus(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "BUTTON" || tag === "A" || tag === "SUMMARY") return true;
  const role = el.getAttribute("role");
  if (role === "button" || role === "link" || role === "menuitem") return true;
  return el.isContentEditable;
}

function isFormFieldTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "input, textarea, select, [contenteditable='true'], [role='textbox']",
    ),
  );
}

function isNestedScrollable(el: Element | null): boolean {
  let n: Element | null = el;
  while (n && n !== document.body && n !== document.documentElement) {
    const st = window.getComputedStyle(n);
    const oy = st.overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      n.scrollHeight > n.clientHeight + 2
    ) {
      return true;
    }
    n = n.parentElement;
  }
  return false;
}

/**
 * Smooths Page Up/Down, Space (page), and arrow keys by routing through Lenis,
 * while leaving native behavior for form fields, nested scroll regions, and
 * Space on buttons/links.
 */
function KeyboardSmoothScroll() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isFormFieldTarget(e.target)) return;

      const rootCanScroll =
        document.documentElement.scrollHeight >
          window.innerHeight + 2 ||
        document.body.scrollHeight > window.innerHeight + 2;
      if (!rootCanScroll) return;

      const active = document.activeElement;
      if (isNestedScrollable(active instanceof Element ? active : null)) return;

      const key = e.key;
      const isSpace = key === " " || key === "Spacebar";
      if (isSpace && isActivatableFocus(active)) return;

      const page = window.innerHeight * 0.88;
      let delta = 0;
      if (key === "ArrowDown") delta = 72;
      else if (key === "ArrowUp") delta = -72;
      else if (key === "PageDown" || isSpace) delta = page;
      else if (key === "PageUp") delta = -page;
      else return;

      e.preventDefault();
      lenis.scrollTo(lenis.targetScroll + delta, {
        lerp: lenis.options.lerp,
      });
    };

    window.addEventListener("keydown", onKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lenis]);

  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis root options={lenisOptions}>
      <MotionFrameSync />
      <KeyboardSmoothScroll />
      {children}
    </ReactLenis>
  );
}
