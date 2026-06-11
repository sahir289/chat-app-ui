"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { TbLayoutSidebarLeftCollapse, TbLayoutSidebarRightCollapse } from "react-icons/tb";
import { Tooltip } from "antd";

import { restoreSession, clearAuthData, authGet, authJson } from "@/utils/authClient";
import {
  SUPER_ADMIN_NAV_LINKS,
  SUPER_ADMIN_UPGRADE_REQUESTS_HREF,
} from "@/components/super-admin/constants";
import {
  SuperAdminUpgradeRequestsProvider,
  useSuperAdminPendingUpgradeCount,
} from "@/components/super-admin/SuperAdminUpgradeRequestsProvider";
import { WebsiteAnalyticsSiteProvider } from "@/components/super-admin/website-analytics/WebsiteAnalyticsSiteContext";
import { logger } from "@/utils/logger";
import { buildLoginRedirectHref } from "@/utils/returnUrl";
import Image from "next/image";
import { useConfirmation } from "@/contexts/ConfirmationContext";

export const dynamic = "force-dynamic";

/** Collapsed sidebar tooltips: brand navy background. */
const SIDEBAR_TOOLTIP_BG = "#292555";

function formatPendingBadge(count: number): string {
  if (count > 99) return "99+";
  return String(count);
}

function SuperAdminLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pendingUpgradeCount = useSuperAdminPendingUpgradeCount();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { confirm } = useConfirmation();

  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  useEffect(() => {
    let active = true;

    const loadUserInfo = async () => {
      const hasSession = await restoreSession();
      if (!active) return;

      if (!hasSession) {
        const search = searchParams.toString();
        router.replace(
          buildLoginRedirectHref(pathname ?? "/", search ? `?${search}` : ""),
        );
        return;
      }

      try {
        const res = await authGet<any>("/api/auth/me");
        if (res.data) {
          const role = res.data.role || "";
          const isSuperAdmin = res.data.isSuperAdmin || false;

          if (role !== "SUPER_ADMIN" && !isSuperAdmin) {
            router.replace("/dashboard");
            return;
          }

          setUserName(res.data.name || "");
          setUserEmail(res.data.email || "");
          setUserRole(role || "SUPER_ADMIN");
        }
      } catch (err) {
        logger.error("[super-admin/layout] Failed to load user info", err);
        const search = searchParams.toString();
        router.replace(
          buildLoginRedirectHref(pathname ?? "/", search ? `?${search}` : ""),
        );
      }
    };

    void loadUserInfo();

    return () => {
      active = false;
    };
  }, [router, pathname, searchParams]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isMobileMenuOpen]);

  const handleLogout = useCallback(async () => {
    const confirmed = await confirm({
      title: "Logout",
      message: "Are you sure you want to logout?",
      confirmText: "Logout",
      cancelText: "Cancel",
      variant: "warning",
    });

    if (confirmed) {
      try {
        await authJson("/api/auth/logout", "POST");
        clearAuthData();
        router.replace("/auth/login");
      } catch (err) {
        logger.error("[super-admin/layout] Logout error", err);
        clearAuthData();
        router.replace("/auth/login");
      }
    }
  }, [router, confirm]);

  const navActive =
    "bg-[var(--color-sidebar-active-bg)] font-semibold !text-[var(--color-primary)] ring-1 ring-[var(--color-primary-light)]/25 shadow-sm shadow-slate-900/[0.04]";
  const navIdle =
    "!text-slate-600 hover:bg-slate-100 hover:!text-[var(--color-primary-dark)]";
  const navBase =
    "group flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-colors";

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden touch-none"
          onClick={() => setIsMobileMenuOpen(false)}
          onTouchStart={(e) => {
            if (e.target === e.currentTarget) {
              setIsMobileMenuOpen(false);
            }
          }}
        />
      )}

      <button
        type="button"
        onClick={() => setIsMobileMenuOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/95 text-slate-700 shadow-sm transition-colors hover:bg-slate-50 lg:hidden touch-manipulation"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[min(100%,280px)] shrink-0 flex-col overflow-hidden border-r border-slate-200/90 bg-white px-3 py-5 shadow-xl shadow-slate-900/10 transition-transform duration-300 ease-in-out lg:hidden ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="mb-5 flex items-center justify-between gap-2 px-1">
          <div className="relative h-8 min-w-0 flex-1 lg:h-10">
            {/* <Image src="/mitraVarta.svg" alt="Mitra Varta logo" fill className="object-contain object-left" /> */}
            QueriesResolve
          </div>
          <button
            type="button"
            aria-label="Close mobile menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 touch-manipulation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex min-h-0 w-full flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden pb-3 text-sm scrollbar-hide">
          {SUPER_ADMIN_NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || (link.href !== "/platform-prime" && pathname?.startsWith(link.href));
            const Icon = link.icon;
            const showUpgradeBadge =
              link.href === SUPER_ADMIN_UPGRADE_REQUESTS_HREF && pendingUpgradeCount > 0;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label={link.label}
                title={link.label}
                className={`${navBase} w-full touch-manipulation ${active ? navActive : navIdle}`}
              >
                <span
                  className={`shrink-0 [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] ${active ? "text-[var(--color-primary)]" : "text-slate-500"}`}
                >
                  <Icon />
                </span>
                <span
                  className={`min-w-0 flex-1 truncate font-medium ${active ? "!text-[var(--color-primary)]" : "!text-slate-600 group-hover:!text-[var(--color-primary-dark)]"}`}
                >
                  {link.label}
                </span>
                {showUpgradeBadge && (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold tabular-nums text-white">
                    {formatPendingBadge(pendingUpgradeCount)}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto shrink-0 space-y-3 border-t border-slate-200/90 pt-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-100 px-3 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                title={`${userName || userEmail || "Account"} ${userRole ? `(${userRole})` : ""}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-[10px] font-bold text-white shadow-sm"
              >
                {(userName || userEmail || "A").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[var(--color-primary)]">{userName || userEmail || "Account"}</div>
                <div className="truncate text-xs text-slate-500">{userRole || "User"}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800 touch-manipulation"
            >
              <span>Logout</span>
              <LogOut className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar — same header toggle + rail pattern as admin dashboard */}
      <div className="relative hidden shrink-0 lg:block">
        <aside
          className={`flex h-screen flex-col overflow-hidden border-r border-slate-200/90 bg-white shadow-[4px_0_32px_-12px_rgba(15,23,42,0.06)] transition-[width] duration-300 ease-out ${isSidebarExpanded ? "w-[260px]" : "w-[88px]"
            }`}
        >
          <div className={`flex h-full min-h-0 flex-col pb-5 pt-2 ${isSidebarExpanded ? "px-3" : "px-1.5"}`}>
            <div className={`mb-2 min-h-14 flex items-center gap-2 px-0.5 ${isSidebarExpanded ? "justify-between" : "justify-center"}`}>
              {isSidebarExpanded && (
                <div className="relative h-10 w-[7.5rem] shrink-0">
                  {/* <Image
                    src="/mitraVarta.svg"
                    alt="Mitra Varta logo"
                    fill
                    className="object-contain"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  /> */}
                  QueriesResolve
                </div>
              )}

              {!isSidebarExpanded ? (
                <Tooltip
                  title="Expand sidebar"
                  placement="right"
                  color={SIDEBAR_TOOLTIP_BG}
                  mouseEnterDelay={0.1}
                  getPopupContainer={() => document.body}
                >
                  <button
                    type="button"
                    aria-label="Expand sidebar"
                    onClick={() => setIsSidebarExpanded((prev) => !prev)}
                    className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/90 text-slate-700 transition-colors hover:bg-slate-100 hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                  >
                    <TbLayoutSidebarRightCollapse className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </button>
                </Tooltip>
              ) : (
                <button
                  type="button"
                  aria-label="Collapse sidebar"
                  onClick={() => setIsSidebarExpanded((prev) => !prev)}
                  className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/90 text-slate-700 transition-colors hover:bg-slate-100 hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                >
                  <TbLayoutSidebarLeftCollapse className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </button>
              )}
            </div>

            <nav
              className={`flex min-h-0 w-full flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden py-2 text-sm scrollbar-hide ${isSidebarExpanded ? "" : "items-center"
                }`}
            >
              {SUPER_ADMIN_NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href || (link.href !== "/platform-prime" && pathname?.startsWith(link.href));
                const Icon = link.icon;
                const showUpgradeBadge =
                  link.href === SUPER_ADMIN_UPGRADE_REQUESTS_HREF && pendingUpgradeCount > 0;
                const navLink = (
                  <Link
                    href={link.href}
                    aria-label={link.label}
                    className={`group relative ${navBase} ${isSidebarExpanded ? "w-full justify-start" : "w-11 justify-center px-0"
                      } ${active ? navActive : navIdle}`}
                  >
                    <span
                      className={`relative shrink-0 [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] ${active ? "text-[var(--color-primary)]" : "text-slate-500"}`}
                    >
                      <Icon />
                      {!isSidebarExpanded && showUpgradeBadge && (
                        <span className="absolute -right-1.5 -top-1 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-0.5 text-[10px] font-bold leading-none text-white">
                          {formatPendingBadge(pendingUpgradeCount)}
                        </span>
                      )}
                    </span>
                    {isSidebarExpanded && (
                      <>
                        <span
                          className={`min-w-0 flex-1 truncate font-medium ${active ? "!text-[var(--color-primary)]" : "!text-slate-600 group-hover:!text-[var(--color-primary-dark)]"}`}
                        >
                          {link.label}
                        </span>
                        {showUpgradeBadge && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold tabular-nums text-white">
                            {formatPendingBadge(pendingUpgradeCount)}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
                return (
                  <React.Fragment key={link.href}>
                    {!isSidebarExpanded ? (
                      <Tooltip
                        title={link.label}
                        placement="right"
                        color={SIDEBAR_TOOLTIP_BG}
                        mouseEnterDelay={0.1}
                        getPopupContainer={() => document.body}
                      >
                        {navLink}
                      </Tooltip>
                    ) : (
                      navLink
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            <div className="mt-auto shrink-0 space-y-3 border-t border-slate-200/90 pt-4">
              <div
                className={`flex rounded-2xl bg-slate-100 px-3 py-2.5 ${isSidebarExpanded ? "items-center justify-between gap-2" : "flex-col items-center gap-2 px-2"
                  }`}
              >
                <div className={`flex min-w-0 items-center gap-3 ${isSidebarExpanded ? "flex-1" : ""}`}>
                  <div
                    title={
                      isSidebarExpanded
                        ? undefined
                        : `${userName || userEmail || "Account"} ${userRole ? `(${userRole})` : ""}`
                    }
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-[10px] font-bold text-white shadow-sm"
                  >
                    {(userName || userEmail || "A").slice(0, 2).toUpperCase()}
                  </div>
                  {isSidebarExpanded && (
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--color-primary)]">{userName || userEmail || "Account"}</div>
                      <div className="truncate text-xs text-slate-500">{userRole || "User"}</div>
                    </div>
                  )}
                </div>
                {!isSidebarExpanded ? (
                  <Tooltip
                    title="Logout"
                    placement="right"
                    color={SIDEBAR_TOOLTIP_BG}
                    mouseEnterDelay={0.1}
                    getPopupContainer={() => document.body}
                  >
                    <button
                      type="button"
                      onClick={handleLogout}
                      aria-label="Logout"
                      className="group relative flex shrink-0 items-center justify-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
                    >
                      <LogOut className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={2} aria-hidden />
                    </button>
                  </Tooltip>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Logout"
                    className="group relative flex shrink-0 items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
                  >
                    <LogOut className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={2} aria-hidden />
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <main className="min-h-0 flex-1 overflow-y-auto pt-14 scrollbar-hide lg:pt-0">
          <div className="pb-6 max-w-[95%] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SuperAdminUpgradeRequestsProvider>
      <WebsiteAnalyticsSiteProvider>
        <SuperAdminLayoutInner>{children}</SuperAdminLayoutInner>
      </WebsiteAnalyticsSiteProvider>
    </SuperAdminUpgradeRequestsProvider>
  );
}
