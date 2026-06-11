"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChartNoAxesCombined, LayoutDashboard, LogOut, MessageCircleMore, Settings, SquareUserRound, UserLock, Crown, Building2, BookOpen, Users, HelpCircle, Reply, Workflow, Menu, X, Bell, CreditCard, PlugZap } from "lucide-react";
import { TbLayoutSidebarLeftCollapse, TbLayoutSidebarRightCollapse } from "react-icons/tb";

import { logger } from "@/utils/logger";

export const dynamic = 'force-dynamic';
import { NotificationsProvider, useNotifications } from "@/components/dashboard/hooks/useNotifications";
import { NotificationPopup } from "@/components/dashboard/NotificationPopup";
import { NotificationDropdown } from "@/components/dashboard/NotificationDropdown";
import { SubscriptionBanner } from "@/components/shared/SubscriptionBanner";
import { FirstLoginWidgetOverviewPopup, getWidgetOverviewSeen } from "@/components/dashboard/FirstLoginWidgetOverviewPopup";
import { useModuleAccess } from "@/hooks/useModuleAccess";
import { restoreSession, clearAuthData, authGet, authJson } from "@/utils/authClient";
import { buildLoginRedirectHref } from "@/utils/returnUrl";
import { PropertyProvider, useProperty } from "@/contexts/PropertyContext";
import { PropertySelector } from "@/components/dashboard/PropertySelector";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import { useAppSelector } from "@/store/hooks";
import { selectUser } from "@/store/slices/authSlice";
import { Tooltip } from "antd";

/** Collapsed sidebar tooltips: brand navy background, light text (Ant Design derives contrast from hex). */
const SIDEBAR_TOOLTIP_BG = "#292555";

function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { selectedPropertyId, setSelectedPropertyId, properties } = useProperty();
  const { confirm } = useConfirmation();

  // Extract chatId from pathname if we're on a chat detail page
  // Also check sessionStorage for active chat on chats list page
  const [activeChatIdFromStorage, setActiveChatIdFromStorage] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [userAvatarUrl, setUserAvatarUrl] = useState<string>("");
  const [hasAvatarLoadError, setHasAvatarLoadError] = useState(false);
  const [showWidgetOverviewPopup, setShowWidgetOverviewPopup] = useState(false);

  const openChatId = useMemo(() => {
    // Check if we're on a chat detail page
    const chatDetailMatch = pathname?.match(/^\/dashboard\/chats\/([^/]+)$/);
    if (chatDetailMatch) {
      return chatDetailMatch[1];
    }

    // If we're on the chats list page, use the active chat from sessionStorage
    if (pathname === '/dashboard/chats') {
      return activeChatIdFromStorage;
    }

    return null;
  }, [pathname, activeChatIdFromStorage]);

  // Sync with sessionStorage when on chats page
  useEffect(() => {
    if (pathname === '/dashboard/chats' && typeof window !== 'undefined') {
      const updateFromStorage = () => {
        const activeChatId = sessionStorage.getItem('activeChatId');
        setActiveChatIdFromStorage(activeChatId);
      };

      const handleActiveChatIdChanged = (e: CustomEvent) => {
        setActiveChatIdFromStorage(e.detail?.chatId || null);
      };

      // Read initial value
      updateFromStorage();

      // Listen for custom event from chats page (same tab)
      window.addEventListener('activeChatIdChanged', handleActiveChatIdChanged as EventListener);

      // Also listen for storage events (different tabs)
      window.addEventListener('storage', updateFromStorage);

      return () => {
        window.removeEventListener('activeChatIdChanged', handleActiveChatIdChanged as EventListener);
        window.removeEventListener('storage', updateFromStorage);
      };
    } else {
      setActiveChatIdFromStorage(null);
    }
  }, [pathname]);

  // Handle property change with navigation for property-specific routes
  const handlePropertyChange = useCallback((id: string) => {
    setSelectedPropertyId(id);

    // If we're on a property-specific route, navigate to the same route for the new property
    const propertyRouteMatch = pathname.match(/^\/dashboard\/properties\/([^/]+)(\/.*)?$/);
    if (propertyRouteMatch) {
      const currentPropertyId = propertyRouteMatch[1];
      const subPath = propertyRouteMatch[2] || '';
      // Only navigate if the property actually changed
      if (currentPropertyId !== id) {
        router.push(`/dashboard/properties/${id}${subPath}`);
      }
    }
  }, [pathname, router, setSelectedPropertyId]);

  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      const hasSession = await restoreSession();
      if (!active) return;

      if (!hasSession) {
        setIsSidebarLoading(false);
        const search = searchParams.toString();
        router.replace(
          buildLoginRedirectHref(pathname ?? "/", search ? `?${search}` : ""),
        );
        return;
      }

      // Check if user is SUPER_ADMIN and redirect to super admin dashboard
      // Also load user info to avoid duplicate API call
      try {
        const res = await authGet<any>("/api/auth/me");
        if (!active) return;

        if (res.data) {
          const role = res.data.role || "";
          const isSuperAdmin = res.data.isSuperAdmin || false;

          // Set user info from this call (reuse the data)
          setUserName(res.data.name || "");
          setUserEmail(res.data.email || "");
          setUserRole(role);
          setUserAvatarUrl(res.data.avatarUrl || "");
          setHasAvatarLoadError(false);

          // Redirect super admins to super admin dashboard
          if (role === "SUPER_ADMIN" || isSuperAdmin) {
            router.replace("/platform-prime");
          } else if (!getWidgetOverviewSeen()) {
            setShowWidgetOverviewPopup(true);
          }
        }
      } catch (err) {
        logger.error("[dashboard/layout] Failed to check user role", err);
      } finally {
        if (active) {
          setIsSidebarLoading(false);
        }
      }
    };

    void bootstrapSession();

    return () => {
      active = false;
    };
  }, [router, pathname, searchParams]);

  // Handle propertyId from URL path (for property-specific routes)
  useEffect(() => {
    if (properties.length > 0) {
      // Check if we're on a property-specific route
      const propertyRouteMatch = pathname.match(/^\/dashboard\/properties\/([^/]+)/);
      if (propertyRouteMatch) {
        const propertyIdFromPath = propertyRouteMatch[1];
        if (properties.some((p) => p.id === propertyIdFromPath)) {
          setSelectedPropertyId(propertyIdFromPath);
        }
      }
    }
  }, [pathname, properties, setSelectedPropertyId]);

  // Handle propertyId from URL query params (for deep links)
  useEffect(() => {
    if (globalThis.window !== undefined && properties.length > 0) {
      const params = new URLSearchParams(globalThis.window.location.search);
      const propertyIdFromUrl = params.get("propertyId");
      if (propertyIdFromUrl && properties.some((p) => p.id === propertyIdFromUrl)) {
        setSelectedPropertyId(propertyIdFromUrl);
      }
    }
  }, [properties, setSelectedPropertyId]);

  const {
    totalUnreadChats,
    totalUnreadMessages,
    notifications,
    notificationsEnabled,
    clearChatNotifications,
    setScope,
  } = useNotifications();
  const { hasModule, isPro } = useModuleAccess();
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState<HTMLElement | null>(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarLoading, setIsSidebarLoading] = useState(true);

  useEffect(() => {
    setScope(selectedPropertyId, openChatId);
  }, [selectedPropertyId, openChatId, setScope]);

  const handleNotificationClick = useCallback((chatId: string) => {
    // Clear notification immediately when clicked (before navigation)
    clearChatNotifications(chatId);
    // stopSound();
  }, [clearChatNotifications]);

  const handleNotificationButtonClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    setNotificationAnchorEl(e.currentTarget);
    setIsNotificationDropdownOpen((prev) => !prev);
  }, []);

  const closeNotificationDropdown = useCallback(() => {
    setIsNotificationDropdownOpen(false);
    setNotificationAnchorEl(null);
  }, []);

  useEffect(() => {
    logger.log("[dashboard/layout] Notification counts:", {
      totalUnreadChats,
      totalUnreadMessages,
      propertyId: selectedPropertyId,
    });
    if (!selectedPropertyId) {
      logger.warn("[dashboard/layout] No propertyId set - notifications will not work!");
    }
  }, [totalUnreadChats, totalUnreadMessages, selectedPropertyId]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isMobileMenuOpen]);

  // User info is now loaded in bootstrapSession to avoid duplicate API calls

  // Navigation links as per requirements: Dashboard, Chats, Leads, Analytics, Team, Account, Properties, Knowledge, Visitors, FAQs, Quick Replies, Chatbot Flows
  const allLinks = useMemo(() => [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard />, module: "analytics" as const },
    { href: "/dashboard/chats", label: "Chats", icon: <MessageCircleMore />, module: "chats" as const },
    { href: "/dashboard/leads", label: "Leads", icon: <SquareUserRound />, module: "leads" as const },
    { href: "/dashboard/crm", label: "CRM Integrations", icon: <PlugZap />, module: "integrations" as const },
    { href: "/dashboard/analytics", label: "Analytics", icon: <ChartNoAxesCombined />, module: "analytics" as const },
    { href: "/dashboard/properties", label: "Properties", icon: <Building2 />, module: "properties" as const },
    { href: "/dashboard/knowledge", label: "Knowledge", icon: <BookOpen />, module: "knowledge_base" as const },
    { href: "/dashboard/visitors", label: "Visitors", icon: <Users />, module: "visitors" as const },
    { href: "/dashboard/faqs", label: "FAQs", icon: <HelpCircle />, module: undefined },
    { href: "/dashboard/quick-replies", label: "Quick Replies", icon: <Reply />, module: undefined },
    { href: "/dashboard/chatbot-flows", label: "Chatbot Flows", icon: <Workflow />, module: undefined },
    { href: "/dashboard/team", label: "Team", icon: <UserLock />, module: "team" as const },
    { href: "/dashboard/company", label: "Company", icon: <Building2 />, module: "company" as const },
    { href: "/dashboard/billing", label: "Billing", icon: <CreditCard />, module: "billing" as const },
    { href: "/dashboard/settings", label: "Account", icon: <Settings />, module: "account" as const },
  ], []);

  // Filter links based on module access
  const links = useMemo(() => allLinks.filter((link) => {
    if (!link.module) return true;
    return hasModule(link.module);
  }), [allLinks, hasModule]);

  const mainLinks = useMemo(
    () =>
      links.filter(
        (link) =>
          link.href !== "/dashboard/team" &&
          link.href !== "/dashboard/settings" &&
          link.href !== "/dashboard/company" &&
          link.href !== "/dashboard/billing"
      ),
    [links],
  );

  const accountLinks = useMemo(
    () =>
      links.filter(
        (link) =>
          link.href === "/dashboard/team" ||
          link.href === "/dashboard/settings" ||
          link.href === "/dashboard/company" ||
          link.href === "/dashboard/billing"
      ),
    [links],
  );

  /** Current section title for the top header (matches sidebar sections + nested routes). */
  const headerPageTitle = useMemo(() => {
    const p = pathname ?? "";
    if (p === "/dashboard" || p === "/dashboard/") return "Dashboard";
    if (/^\/dashboard\/properties\/[^/]+\/training/.test(p)) return "Training";
    if (/^\/dashboard\/properties\/[^/]+\/settings/.test(p)) return "Property settings";
    if (p.startsWith("/dashboard/chats")) return "Chats";
    if (p.startsWith("/dashboard/leads")) return "Leads";
    if (p.startsWith("/dashboard/analytics")) return "Analytics";
    if (p.startsWith("/dashboard/properties")) return "Properties";
    if (p.startsWith("/dashboard/knowledge")) return "Knowledge";
    if (p.startsWith("/dashboard/visitors")) return "Visitors";
    if (p.startsWith("/dashboard/faqs")) return "FAQs";
    if (p.startsWith("/dashboard/quick-replies")) return "Quick Replies";
    if (p.startsWith("/dashboard/chatbot-flows")) return "Chatbot Flows";
    if (p.startsWith("/dashboard/crm")) return "CRM Integrations";
    if (p.startsWith("/dashboard/team")) return "Team";
    if (p.startsWith("/dashboard/billing")) return "Billing";
    if (p.startsWith("/dashboard/company")) return "Company";
    if (p.startsWith("/dashboard/settings")) return "Account";
    if (p.startsWith("/dashboard/webhooks")) return "Webhooks";
    return "Dashboard";
  }, [pathname]);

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
        logger.error("[dashboard/layout] Logout error", err);
        clearAuthData();
        router.replace("/auth/login");
      }
    }
  }, [router, confirm]);


  const navActive =
    "bg-slate-100 font-semibold !text-[var(--color-primary)] ring-1 ring-[var(--color-primary-light)]/25 shadow-sm shadow-slate-900/[0.04]";
  const navIdle =
    "!text-slate-600 hover:bg-slate-100 hover:!text-[var(--color-primary-dark)]";
  const navBase =
    "group flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-colors";
  const sidebarSkeletonCount = 7;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* First-time login: website integration overview popup (5s, one-time) */}
      <FirstLoginWidgetOverviewPopup
        show={showWidgetOverviewPopup}
        onClose={() => setShowWidgetOverviewPopup(false)}
      />
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden touch-none"
          onClick={() => setIsMobileMenuOpen(false)}
          onTouchStart={(e) => {
            // Prevent sidebar from closing when touching inside it
            if (e.target === e.currentTarget) {
              setIsMobileMenuOpen(false);
            }
          }}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[min(100%,280px)] shrink-0 flex-col overflow-hidden border-r border-slate-200/90 bg-white px-3 py-5 shadow-xl shadow-slate-900/10 transition-transform duration-300 ease-in-out lg:hidden ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="mb-5 flex items-center justify-between gap-2 px-1">
          <div className="relative lg:h-10 h-8 min-w-0 flex-1">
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
          {isSidebarLoading ? (
            Array.from({ length: sidebarSkeletonCount }).map((_, index) => (
              <div
                key={`mobile-main-skeleton-${index}`}
                className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 py-2.5"
              >
                <div className="h-5 w-5 shrink-0 animate-pulse rounded bg-slate-200" />
                <div className="h-3 flex-1 animate-pulse rounded bg-slate-200" />
              </div>
            ))
          ) : (
            <>
              {mainLinks.map((link) => {
                const active = pathname === link.href || (link.href !== "/dashboard" && pathname?.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    id={link.href === "/dashboard" ? "dashboard-tour-target-mobile" : undefined}
                    aria-label={link.label}
                    className={`${navBase} w-full touch-manipulation ${active ? navActive : navIdle}`}
                  >
                    <span className={`shrink-0 [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] ${active ? "text-[var(--color-primary)]" : "text-slate-500"}`}>{link.icon}</span>
                    <span className={`truncate font-medium ${active ? "!text-[var(--color-primary)]" : "!text-slate-600 group-hover:!text-[var(--color-primary-dark)]"}`}>{link.label}</span>
                  </Link>
                );
              })}

              {accountLinks.length > 0 && <div className="my-3 h-px shrink-0 bg-slate-200/90" aria-hidden />}

              {accountLinks.map((link) => {
                const active = pathname === link.href || pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label={link.label}
                    className={`${navBase} w-full touch-manipulation ${active ? navActive : navIdle}`}
                  >
                    <span className={`shrink-0 [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] ${active ? "text-[var(--color-primary)]" : "text-slate-500"}`}>{link.icon}</span>
                    <span className={`truncate font-medium ${active ? "!text-[var(--color-primary)]" : "!text-slate-600 group-hover:!text-[var(--color-primary-dark)]"}`}>{link.label}</span>
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        <div className="mt-auto shrink-0 space-y-3 border-t border-slate-200/90 pt-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-100 px-3 py-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold shadow-sm ${isSidebarLoading
                  ? "animate-pulse bg-slate-200 text-transparent"
                  : "bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white"
                  }`}
              >
                {!isSidebarLoading && userAvatarUrl && !hasAvatarLoadError ? (
                  <Image
                    src={userAvatarUrl}
                    width={32}
                    height={32}
                    alt={`${userName || userEmail || "User"} avatar`}
                    className="lg:h-full lg:w-full h-8 w-8 rounded-full lg:object-cover object-contain"
                    referrerPolicy="no-referrer"
                    onError={() => setHasAvatarLoadError(true)}
                  />
                ) : (
                  isSidebarLoading ? "AA" : (userName || userEmail || "A").slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                {isSidebarLoading ? (
                  <>
                    <div className="mb-1 h-3.5 w-24 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
                  </>
                ) : (
                  <>
                    <div className="truncate text-sm font-semibold text-[var(--color-primary)]">{userName || userEmail || "Account"}</div>
                    <div className="truncate text-xs text-slate-500">{userRole || "User"}</div>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              disabled={isSidebarLoading}
              className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800 touch-manipulation disabled:pointer-events-none disabled:opacity-50"
            >
              <span>Logout</span>
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
            </button>
          </div>
        </div>
      </aside>

      {/* Desktop Sidebar — rail + collapse handle on the outer edge (half in / half out) */}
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
              {isSidebarLoading ? (
                Array.from({ length: sidebarSkeletonCount }).map((_, index) => (
                  <div
                    key={`desktop-main-skeleton-${index}`}
                    className={`flex min-h-11 items-center rounded-2xl py-2.5 ${isSidebarExpanded ? "w-full gap-3 px-3" : "w-11 justify-center px-0"
                      }`}
                  >
                    <div className="h-5 w-5 shrink-0 animate-pulse rounded bg-slate-200" />
                    {isSidebarExpanded && <div className="h-3 w-full animate-pulse rounded bg-slate-200" />}
                  </div>
                ))
              ) : (
                <>
                  {mainLinks.map((link) => {
                    const active = pathname === link.href || (link.href !== "/dashboard" && pathname?.startsWith(link.href));
                    const navLink = (
                      <Link
                        href={link.href}
                        id={link.href === "/dashboard" ? "dashboard-tour-target" : undefined}
                        aria-label={link.label}
                        className={`group relative ${navBase} ${isSidebarExpanded ? "w-full justify-start" : "w-11 justify-center px-0"
                          } ${active ? navActive : navIdle}`}
                      >
                        <span className={`shrink-0 [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] ${active ? "text-[var(--color-primary)]" : "text-slate-500"}`}>{link.icon}</span>
                        {isSidebarExpanded && (
                          <span className={`truncate font-medium ${active ? "!text-[var(--color-primary)]" : "!text-slate-600 group-hover:!text-[var(--color-primary-dark)]"}`}>
                            {link.label}
                          </span>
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

                  {accountLinks.length > 0 && <div className="my-3 h-px w-full shrink-0 bg-slate-200/90" aria-hidden />}

                  {accountLinks.map((link) => {
                    const active = pathname === link.href || pathname?.startsWith(link.href);
                    const navLink = (
                      <Link
                        href={link.href}
                        aria-label={link.label}
                        className={`group relative ${navBase} ${isSidebarExpanded ? "w-full justify-start" : "w-11 justify-center px-0"
                          } ${active ? navActive : navIdle}`}
                      >
                        <span className={`shrink-0 [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem] ${active ? "text-[var(--color-primary)]" : "text-slate-500"}`}>{link.icon}</span>
                        {isSidebarExpanded && (
                          <span className={`truncate font-medium ${active ? "!text-[var(--color-primary)]" : "!text-slate-600 group-hover:!text-[var(--color-primary-dark)]"}`}>
                            {link.label}
                          </span>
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
                </>
              )}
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
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold shadow-sm ${isSidebarLoading
                      ? "animate-pulse bg-slate-200 text-transparent"
                      : "bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white"
                      }`}
                  >
                    {!isSidebarLoading && userAvatarUrl && !hasAvatarLoadError ? (
                      <Image
                        src={userAvatarUrl}
                        width={32}
                        height={32}
                        alt={`${userName || userEmail || "User"} avatar`}
                        className="lg:h-full lg:w-full h-8 w-8 rounded-full lg:object-cover object-contain"
                        referrerPolicy="no-referrer"
                        onError={() => setHasAvatarLoadError(true)}
                      />
                    ) : (
                      isSidebarLoading ? "AA" : (userName || userEmail || "A").slice(0, 2).toUpperCase()
                    )}
                  </div>
                  {isSidebarExpanded && (
                    <div className="min-w-0">
                      {isSidebarLoading ? (
                        <>
                          <div className="mb-1 h-3.5 w-24 animate-pulse rounded bg-slate-200" />
                          <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
                        </>
                      ) : (
                        <>
                          <div className="truncate text-sm font-semibold text-[var(--color-primary)]">{userName || userEmail || "Account"}</div>
                          <div className="truncate text-xs text-slate-500">{userRole || "User"}</div>
                        </>
                      )}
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
                      disabled={isSidebarLoading}
                      className="group relative flex shrink-0 items-center justify-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800 disabled:pointer-events-none disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
                    </button>
                  </Tooltip>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Logout"
                    disabled={isSidebarLoading}
                    className="group relative flex shrink-0 items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-800 disabled:pointer-events-none disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <SubscriptionBanner />

        <header className="sticky top-0 z-30 flex min-h-14 shrink-0 items-center gap-2 border-b border-slate-200/80 bg-white/95 px-3 py-2.5 backdrop-blur-md supports-[backdrop-filter]:bg-white/80 sm:gap-3 sm:px-4 lg:px-6">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/90 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden touch-manipulation"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 pr-1">
            <h1 className="truncate font-[family-name:var(--font-heading)] text-xs font-bold tracking-tight text-[#292555] md:text-xl">
              {headerPageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {isPro() && (
              <div className="flex items-center gap-1 rounded-full bg-[var(--color-primary)] px-2 py-1 text-[10px] font-bold text-white shadow-sm sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs">
                <Crown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                PRO
              </div>
            )}
            {properties.length > 0 && (
              <div
                id="workspace-tour-target"
                className="flex shrink-0 items-center gap-2"
              >
                <span className="hidden shrink-0 text-[10px] font-bold uppercase tracking-wider text-slate-400 md:inline">
                  Workspace
                </span>
                <div className="w-[9.75rem] shrink-0 sm:w-[11rem] md:w-[12.5rem] lg:w-[13rem]">
                  <PropertySelector
                    properties={properties}
                    value={selectedPropertyId ?? undefined}
                    onChange={handlePropertyChange}
                  />
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleNotificationButtonClick}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/90 text-slate-700 transition-colors hover:bg-slate-100"
              title={`${totalUnreadChats} unread chats · ${totalUnreadMessages} unread messages`}
              aria-label="Open chats notifications"
            >
              <Bell className="h-5 w-5" strokeWidth={1.75} />
              {totalUnreadChats > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--color-error)] px-1 text-[10px] font-bold text-white shadow-md">
                  {totalUnreadChats}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto bg-slate-50 scroll-smooth scrollbar-hide">
          {children}
        </main>
      </div>

      <NotificationDropdown
        isOpen={isNotificationDropdownOpen}
        onClose={closeNotificationDropdown}
        notifications={notifications}
        totalUnreadChats={totalUnreadChats}
        totalUnreadMessages={totalUnreadMessages}
        onNotificationClick={handleNotificationClick}
        anchorElement={notificationAnchorEl}
      />

      <NotificationPopup
        notifications={notifications}
        enabled={notificationsEnabled}
        onClose={handleNotificationClick}
      />

    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const user = useAppSelector(selectUser);
  const isSuperAdmin = user?.role === "SUPER_ADMIN" || user?.isSuperAdmin;

  useEffect(() => {
    if (isSuperAdmin) {
      router.replace("/platform-prime");
    }
  }, [isSuperAdmin, router]);

  if (isSuperAdmin) {
    return null;
  }

  return (
    <PropertyProvider>
      <NotificationsProvider>
        <DashboardLayoutContent>{children}</DashboardLayoutContent>
      </NotificationsProvider>
    </PropertyProvider>
  );
}
