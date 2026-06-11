"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#________";

type ScrambleTextProps = {
  text: string;
  active: boolean;
  durationMs?: number;
  className?: string;
};

const randomChar = () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];

export default function ScrambleText({
  text,
  active,
  durationMs = 460,
  className,
}: ScrambleTextProps) {
  const reduceMotion = useReducedMotion();
  const [displayText, setDisplayText] = useState(text);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const prevActiveRef = useRef(false);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startRef.current = null;
  }, []);

  useEffect(() => {
    setDisplayText(text);
  }, [text]);

  useEffect(() => {
    if (reduceMotion) {
      stopAnimation();
      setDisplayText(text);
      prevActiveRef.current = active;
      return;
    }

    if (!active) {
      stopAnimation();
      setDisplayText(text);
      prevActiveRef.current = false;
      return;
    }

    if (prevActiveRef.current) return;
    prevActiveRef.current = true;

    const animate = (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / durationMs, 1);
      const revealCount = Math.floor(text.length * progress);

      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx < revealCount) return text[idx];
          return randomChar();
        })
        .join("");

      setDisplayText(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        setDisplayText(text);
        stopAnimation();
      }
    };

    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      stopAnimation();
    };
  }, [active, durationMs, reduceMotion, stopAnimation, text]);

  return (
    <span className={`relative inline-block whitespace-nowrap ${className ?? ""}`} aria-label={text}>
      <span className="opacity-0 select-none" aria-hidden>
        {text}
      </span>
      <span className="pointer-events-none absolute inset-0" aria-hidden>
        {displayText}
      </span>
    </span>
  );
}
