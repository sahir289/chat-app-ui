"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type MouseEvent,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import { scrollElementWithLenis } from "@/utils/scrollElementWithLenis";
import { hashFromHref, pathFromHref } from "./navLinkUtils";

type LandingNavHashContextValue = {
  locationHash: string;
  handleNavLinkClick: (e: MouseEvent<HTMLAnchorElement>, href: string, after?: () => void) => void;
};

const LandingNavHashContext = createContext<LandingNavHashContextValue | null>(null);

export function LandingNavHashProvider({ children }: { children: ReactNode }) {
  const [locationHash, setLocationHash] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();

  useEffect(() => {
    const sync = () => setLocationHash(typeof window !== "undefined" ? window.location.hash : "");
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [pathname]);

  const handleNavLinkClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, href: string, after?: () => void) => {
      if (href === "/") {
        e.preventDefault();
        if (pathname === "/") {
          if (typeof window !== "undefined") {
            if (window.location.hash) {
              window.history.replaceState(null, "", "/");
            }
            setLocationHash("");
            if (lenis) {
              lenis.scrollTo("top", { lerp: lenis.options.lerp });
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }
        } else {
          setLocationHash("");
          router.push("/");
        }
        after?.();
        return;
      }

      const fragment = hashFromHref(href);
      if (fragment === null) {
        after?.();
        return;
      }
      const path = pathFromHref(href);
      if (pathname !== path) {
        after?.();
        return;
      }

      e.preventDefault();

      const id = decodeURIComponent(fragment.slice(1));
      if (window.location.hash !== fragment) {
        window.location.hash = fragment;
      } else {
        const el = document.getElementById(id);
        if (el) scrollElementWithLenis(el, lenis);
      }
      setLocationHash(fragment);
      after?.();
    },
    [pathname, router, lenis]
  );

  return (
    <LandingNavHashContext.Provider value={{ locationHash, handleNavLinkClick }}>
      {children}
    </LandingNavHashContext.Provider>
  );
}

export function useLandingNavHash() {
  const ctx = useContext(LandingNavHashContext);
  if (!ctx) {
    throw new Error("useLandingNavHash must be used within LandingNavHashProvider");
  }
  return ctx;
}
