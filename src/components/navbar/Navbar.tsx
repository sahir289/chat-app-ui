"use client";

import {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useState,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import NavItem from "./NavItem";
import { useScrolled } from "@/hooks/useScrolled";

type NavLink = {
  label: string;
  href: string;
};

type NavbarProps = {
  logo: ReactNode;
  links: NavLink[];
  onNavLinkClick: (
    e: MouseEvent<HTMLAnchorElement>,
    href: string,
    after?: () => void,
  ) => void;
  activeHref?: string;
};

const panelEnterTransition = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

const panelExitTransition = { duration: 0.18, ease: "easeIn" as const };
const backdropEnter = { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };
const backdropExit = { duration: 0.18, ease: "easeIn" as const };

export default function Navbar({
  logo,
  links,
  onNavLinkClick,
  activeHref,
}: NavbarProps) {
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginHovered, setLoginHovered] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const scrolled = useScrolled(24);
  const reduceMotion = useReducedMotion();

  const close = useCallback(() => setMenuOpen(false), []);
  const toggle = useCallback(() => setMenuOpen((open) => !open), []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [close, menuOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mediaQuery.matches);
    sync();
    mediaQuery.addEventListener("change", sync);
    return () => mediaQuery.removeEventListener("change", sync);
  }, []);

  // NEW: removed width and maxWidth animation because Tailwind handles it now
  const navRadius = isDesktop && scrolled ? 9999 : 0;
  const navMarginTop = isDesktop && scrolled ? 24 : 0;

  const navTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.52, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <>
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            key="nav-backdrop"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: backdropEnter }}
            exit={{ opacity: 0, transition: backdropExit }}
            className="fixed inset-0 z-[55] bg-[#FFFFFF33] lg:hidden"
            onClick={close}
          />
        )}
      </AnimatePresence>

      {/* NEW: fixed wrapper so blur background and navbar stay together */}
      <div className="fixed left-0 top-0 z-[60] flex w-full justify-center">
        {/* NEW: top blur background shown only after scroll on desktop */}
        <div
          className={`pointer-events-none absolute left-0 top-0 hidden w-full transition-all duration-500 ease-out lg:block ${
            isDesktop && scrolled
              ? "h-[120px] bg-[#ffffff33] backdrop-blur-[14px]"
              : "h-0 bg-transparent backdrop-blur-0"
          }`}
        />

        <motion.header
          initial={false}
          animate={{
            borderRadius: navRadius,
            marginTop: navMarginTop,
            boxShadow: scrolled
              ? "0px 0px 4px 0px #00000040"
              : "0px 0px 0px 0px rgba(0,0,0,0)",
          }}
          transition={navTransition}
          // NEW: backdropFilter added for Safari and normal browsers
          style={{
            WebkitBackdropFilter: "blur(10px)",
            backdropFilter: "blur(10px)",
          }}
          className={`relative z-[61] flex w-full flex-col border-b border-[#242424]/8 transition-all duration-500 ease-out ${
            isDesktop && scrolled
              ? "mx-auto bg-[#fffdf8] lg:w-[90%] lg:max-w-[1600px] lg:border-[#00000014] lg:bg-[#fffdf8]/90 lg:backdrop-blur-[10px]"
              : "mx-auto bg-[#fffdf8] lg:w-full lg:max-w-none lg:bg-[#FFFFFF33]"
          } ${menuOpen ? "rounded-none lg:rounded-3xl" : ""}`}
        >
          <div
            className={`relative flex h-[80px] w-full shrink-0 items-center justify-between gap-2 px-4 sm:h-[70px] sm:px-6 ${
              scrolled ? "lg:px-8" : "lg:px-10"
            }`}
          >
            {logo}

            <nav
              className="absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-6 rounded-full px-2 py-1 lg:flex xl:gap-8"
              aria-label="Primary"
            >
              {links.map((link) => (
                <NavItem
                  key={link.label}
                  label={link.label}
                  href={link.href}
                  onClick={(e) => onNavLinkClick(e, link.href)}
                  isActive={activeHref === link.href}
                />
              ))}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-2 lg:gap-7">
              <div className="hidden items-center gap-4 md:gap-6 lg:flex">
                <Link
                  href="/auth/login"
                  onMouseEnter={() => setLoginHovered(true)}
                  onMouseLeave={() => setLoginHovered(false)}
                  onFocus={() => setLoginHovered(true)}
                  onBlur={() => setLoginHovered(false)}
                  className="whitespace-nowrap rounded-[12px] px-2 py-1 text-[15px] font-semibold !text-[#242424] transition-colors duration-200 hover:!text-[#f59e0b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#242424] xl:text-[16px]"
                >
                  <span className="relative inline-block h-[1.2em] overflow-hidden whitespace-nowrap leading-none">
                    <span className="invisible">Log in</span>
                    <motion.span
                      className="absolute inset-0 !text-[#242424]"
                      animate={
                        loginHovered
                          ? { y: "-115%", opacity: 0 }
                          : { y: "0%", opacity: 1 }
                      }
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      aria-hidden
                    >
                      Log in
                    </motion.span>
                    <motion.span
                      className="absolute inset-0 !text-[#f59e0b]"
                      animate={
                        loginHovered
                          ? { y: "0%", opacity: 1 }
                          : { y: "115%", opacity: 0 }
                      }
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      aria-hidden
                    >
                      Log in
                    </motion.span>
                  </span>
                </Link>

                <Link
                  href="/auth/register"
                  className="whitespace-nowrap rounded-[12px] !bg-[#242424] px-[20px] py-1.5 text-[15px] font-medium tracking-[-0.02em] !text-[#f7f7f7] transition-colors duration-200 hover:!bg-[#1a1a1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f59e0b] xl:px-5 xl:py-1.5 xl:text-[16px]"
                >
                  Get Started
                </Link>
              </div>

              <button
                type="button"
                className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-[#242424]/18 bg-transparent text-[#242424] transition-colors hover:bg-[#242424]/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f59e0b] lg:hidden"
                aria-expanded={menuOpen}
                aria-controls={menuId}
                aria-label={
                  menuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                onClick={toggle}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {menuOpen ? (
                    <motion.span
                      key="close"
                      initial={{ opacity: 0, rotate: -88 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 88 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="flex items-center justify-center"
                    >
                      <X className="h-5 w-5" strokeWidth={2.25} aria-hidden />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="open"
                      initial={{ opacity: 0, rotate: 88 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: -88 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="flex items-center justify-center"
                    >
                      <Menu
                        className="h-5 w-5"
                        strokeWidth={2.25}
                        aria-hidden
                      />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.nav
                id={menuId}
                key="mobile-panel"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0, transition: panelEnterTransition }}
                exit={{
                  opacity: 0,
                  y: -8,
                  transition: panelExitTransition,
                }}
                className="flex w-full flex-col border-t border-[#242424]/10 bg-[#fffdf8]/95 px-0 pb-4 pt-0 shadow-[0_16px_36px_-22px_rgba(0,0,0,0.35)] backdrop-blur-[10px] sm:pb-5 lg:hidden"
                aria-label="Primary mobile"
              >
                <div className="flex w-full flex-col items-center gap-0.5 px-4 py-2 text-center sm:px-6 sm:py-3">
                  {links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={`block w-full max-w-md rounded-xl px-4 py-3 text-center text-[15px] font-medium tracking-[-0.02em] transition-colors hover:bg-[#242424]/[0.06] hover:!text-[#f59e0b] ${
                        activeHref === link.href
                          ? "!text-[#f59e0b]"
                          : "!text-[#666666]"
                      }`}
                      onClick={(e) => onNavLinkClick(e, link.href, close)}
                      aria-current={
                        activeHref === link.href ? "page" : undefined
                      }
                    >
                      {link.label}
                    </Link>
                  ))}

                  <div className="mt-3 flex w-full max-w-md flex-col items-center gap-3 border-t border-[#242424]/10 px-2 pt-4 sm:max-w-lg sm:flex-row sm:justify-center sm:gap-4">
                    <Link
                      href="/auth/login"
                      className="w-full rounded-xl px-4 py-2 text-center text-[15px] font-semibold !text-[#242424] transition-colors hover:bg-[#242424]/[0.06] hover:!text-[#111111] sm:w-auto sm:min-w-[7.5rem]"
                      onClick={close}
                    >
                      Log in
                    </Link>

                    <Link
                      href="/auth/register"
                      className="w-full rounded-xl !bg-[#242424] px-3 py-2 text-center text-[12px] font-medium !text-[#f7f7f7] transition-colors hover:!bg-[#1a1a1a] sm:w-auto sm:min-w-[10.5rem] sm:text-[15px]"
                      onClick={close}
                    >
                      Get Started
                    </Link>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.header>
      </div>
    </>
  );
}
