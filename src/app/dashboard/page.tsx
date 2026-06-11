"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DatePicker, ConfigProvider } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { X } from "lucide-react";

export const dynamic = 'force-dynamic';
import { useDashboardSocket } from "../../components/dashboard/hooks/useDashboardSocket";
import { OverviewCards } from "../../components/dashboard/OverviewCards";
import { useProperty } from "../../contexts/PropertyContext";
import { useDashboardOverview } from "../../hooks/useDashboardOverview";
import { useLiveActivity } from "../../hooks/useLiveActivity";

const { RangePicker } = DatePicker;

function DashboardOverviewSkeleton() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={`overview-skeleton-${index}`}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/[0.03]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
              <div className="h-7 w-24 animate-pulse rounded bg-slate-200" />
            </div>
            <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      ))}
    </section>
  );
}

export default function DashboardPage() {
  const { selectedPropertyId } = useProperty();
  const [overviewRefreshTrigger, setOverviewRefreshTrigger] = useState(0);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Inject mobile calendar styles
  useEffect(() => {
    const styleId = 'mobile-calendar-styles';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Mobile calendar styling - make it smaller */
      @media (max-width: 639px) {
        .ant-picker-dropdown {
          width: 90vw !important;
          max-width: 320px !important;
        }
        .ant-picker-panel-container {
          width: 100% !important;
        }
        .ant-picker-panels {
          display: flex !important;
          flex-direction: column !important;
        }
        .ant-picker-panel {
          width: 100% !important;
          min-width: unset !important;
        }
        .ant-picker-date-panel {
          width: 100% !important;
        }
        .ant-picker-cell {
          height: 28px !important;
          width: calc(14.28% - 2px) !important;
          min-width: unset !important;
          padding: 0 !important;
          font-size: 12px !important;
        }
        .ant-picker-cell-inner {
          width: 100% !important;
          height: 100% !important;
          line-height: 28px !important;
          font-size: 12px !important;
        }
        .ant-picker-header {
          padding: 8px 4px !important;
          font-size: 13px !important;
        }
        .ant-picker-header-view {
          font-size: 13px !important;
        }
        .ant-picker-prev-icon,
        .ant-picker-next-icon,
        .ant-picker-super-prev-icon,
        .ant-picker-super-next-icon {
          font-size: 12px !important;
        }
        .ant-picker-content th {
          height: 28px !important;
          padding: 0 !important;
          font-size: 11px !important;
        }
        .ant-picker-content {
          width: 100% !important;
        }
        .ant-picker-body {
          padding: 4px !important;
        }
        .ant-picker-footer {
          padding: 4px 8px !important;
          font-size: 12px !important;
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      const existingStyle = document.getElementById(styleId);
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, []);

  // Only pass dates if BOTH are selected
  const hasDateRange = !!(dateRange[0] && dateRange[1]);
  const { overview, loading } = useDashboardOverview(
    selectedPropertyId, 
    overviewRefreshTrigger,
    hasDateRange && dateRange[0] ? dateRange[0].format("YYYY-MM-DD") : null,
    hasDateRange && dateRange[1] ? dateRange[1].format("YYYY-MM-DD") : null
  );
  const {
    addMessageEvent,
    addVisitorStatusEvent,
    addChatUpdatedEvent,
    addChatClosedEvent,
  } = useLiveActivity();

  useDashboardSocket({
    propertyId: selectedPropertyId,
    onMessage: (msg) => {
      addMessageEvent(msg);
      // Refresh overview when new messages arrive
      setOverviewRefreshTrigger(prev => prev + 1);
    },
    onVisitorStatus: (data) => {
      addVisitorStatusEvent(data);
      // Refresh overview when visitor status changes
      setOverviewRefreshTrigger(prev => prev + 1);
    },
    onChatUpdated: (data) => {
      addChatUpdatedEvent(data);
      // Refresh overview when chat is updated
      setOverviewRefreshTrigger(prev => prev + 1);
    },
    onChatNew: () => {
      // Refresh overview when new chat is created
      setOverviewRefreshTrigger(prev => prev + 1);
    },
    onChatClosed: (data) => {
      addChatClosedEvent(data);
      // Refresh overview when chat is closed
      setOverviewRefreshTrigger(prev => prev + 1);
    },
  });

  return (
    <div className="h-full min-h-0 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                {loading && !overview ? (
                  <>
                    <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200 sm:w-[260px]" />
                    <div className="h-10 w-24 animate-pulse rounded-md bg-slate-200" />
                  </>
                ) : (
                  <>
                    <ConfigProvider
                      theme={{
                        components: {
                          DatePicker: {
                            cellHeight: isMobile ? 28 : 32,
                            cellWidth: isMobile ? 28 : 32,
                          },
                        },
                      }}
                    >
                      <RangePicker
                        value={dateRange[0] && dateRange[1] ? [dateRange[0], dateRange[1]] : null}
                        maxDate={dayjs()}
                        onChange={(dates) => {
                          if (!dates || (!dates[0] && !dates[1])) {
                            setDateRange([null, null]);
                            return;
                          }

                          const [newStart, newEnd] = dates;

                          if (newStart && dateRange[1] && newStart.isAfter(dateRange[1], "day")) {
                            setDateRange([newStart, null]);
                            return;
                          }

                          if (newStart && newEnd) {
                            if (newStart.isAfter(newEnd, "day")) {
                              setDateRange([newStart, null]);
                              return;
                            }
                            setDateRange([newStart, newEnd]);
                            return;
                          }

                          setDateRange([newStart || null, newEnd || null]);
                        }}
                        disabledDate={(current, { from }) => {
                          if (!current) return false;
                          if (current.isAfter(dayjs(), "day")) return true;
                          if (from) return current.isBefore(from, "day");
                          return false;
                        }}
                        format="YYYY-MM-DD"
                        placeholder={["Start Date", "End Date"]}
                        size="large"
                        className="dashboard-date-picker w-full sm:w-auto"
                        allowClear
                        styles={{
                          popup: {
                            root: {
                              zIndex: 1050,
                            },
                          },
                        }}
                        classNames={{
                          popup: {
                            root: "dashboard-date-picker-popup",
                          },
                        }}
                        getPopupContainer={(trigger) => trigger.parentElement || document.body}
                      />
                    </ConfigProvider>
                    {(dateRange[0] || dateRange[1]) && (
                      <button
                        onClick={() => setDateRange([null, null])}
                        type="button"
                        aria-label="Clear date filter"
                        className="flex shrink-0 touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 sm:px-4"
                      >
                        <X className="h-4 w-4 shrink-0" />
                        <span className="hidden sm:inline">Clear Filter</span>
                        <span className="sm:hidden">Clear</span>
                      </button>
                    )}
                  </>
                )}
              </div>
          </div>
        </div>

        {loading && !overview ? (
          <DashboardOverviewSkeleton />
        ) : (
          <OverviewCards overview={overview} hasDateRange={hasDateRange} />
        )}
      </motion.div>
    </div>
  );
}