"use client";

import { logger } from "@/utils/logger";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useProperty } from "../../contexts/PropertyContext";
import { authGet } from "@/utils/authClient";
import { EmptyState } from "../shared/EmptyState";
import { Table, ConfigProvider } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { Visitor, VisitorsResponse } from "./types";
import {
  acquireDashboardSocket,
  releaseDashboardSocket,
} from "../dashboard/hooks/dashboardSocketManager";

const MOBILE_BREAKPOINT = 640;
const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = ["10", "20", "50", "100"];

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function VisitorsPageContent() {
  const { selectedPropertyId } = useProperty();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const socketRef = useRef<any>(null);
  const loadVisitorsRef = useRef<(() => Promise<void>) | null>(null);

  const loadVisitors = useCallback(async () => {
    if (!selectedPropertyId) {
      setVisitors([]);
      setTotal(0);
      setCurrentPage(1);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await authGet<VisitorsResponse>(
        `/api/visitors?propertyId=${encodeURIComponent(
          selectedPropertyId
        )}&page=${currentPage}&limit=${pageSize}`
      );

      if (result.error) {
        throw new Error(result.error);
      }

      if (!result.data) {
        throw new Error("No data received from server");
      }

      const responseData = result.data as VisitorsResponse;
      const visitorsData = Array.isArray(responseData?.data)
        ? responseData.data
        : [];
      const paginationData = responseData?.pagination;

      setVisitors(visitorsData);
      setTotal(paginationData?.total ?? 0);
    } catch (err) {
      logger.error("[visitors] Failed to load visitors", err);
      setError(err instanceof Error ? err.message : "Failed to load visitors");
      setVisitors([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [selectedPropertyId, currentPage, pageSize]);

  useEffect(() => {
    loadVisitorsRef.current = loadVisitors;
  }, [loadVisitors]);

  useEffect(() => {
    if (typeof window === "undefined" || !selectedPropertyId) return;

    const socket = acquireDashboardSocket();
    if (!socket) return;

    socketRef.current = socket;

    const joinPropertyRoom = () => {
      if (socket.connected && selectedPropertyId) {
        socket.emit("chat:join", {
          role: "dashboard",
          propertyId: String(selectedPropertyId),
        });
      }
    };

    const handleVisitorUpdate = (data: { sessionId: string; lastSeen: string }) => {
      setVisitors((prev) =>
        prev.map((visitor) => {
          if (visitor.sessionId === data.sessionId && visitor.visitorInfo) {
            return {
              ...visitor,
              visitorInfo: {
                ...visitor.visitorInfo,
                lastSeen: data.lastSeen,
              },
            };
          }

          return visitor;
        })
      );

      if (currentPage === 1) {
        loadVisitorsRef.current?.();
      }
    };

    socket.on("visitor:updated", handleVisitorUpdate);
    socket.on("connect", joinPropertyRoom);

    if (socket.connected) {
      joinPropertyRoom();
    }

    return () => {
      socket.off("visitor:updated", handleVisitorUpdate);
      socket.off("connect", joinPropertyRoom);
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
      releaseDashboardSocket();
    };
  }, [selectedPropertyId, currentPage]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    checkMobile();

    let timeoutId: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(checkMobile, 150);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    void loadVisitors();
  }, [loadVisitors]);

  const handlePageChange = useCallback(
    (page: number, size: number) => {
      setCurrentPage(page);
      if (size !== pageSize) {
        setPageSize(size);
        setCurrentPage(1);
      }
    },
    [pageSize]
  );

  const handlePageSizeChange = useCallback((_current: number, size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  }, []);

  const columns: ColumnsType<Visitor> = useMemo(
    () => [
      {
        title: "Session ID",
        dataIndex: "sessionId",
        key: "sessionId",
        width: "15%",
        render: (text: string) => (
          <span className="font-mono text-slate-900 text-xs sm:text-sm">
            {text.substring(0, 8)}...
          </span>
        ),
        responsive: ["xs", "sm", "md", "lg", "xl"],
      },
      {
        title: "Location",
        key: "location",
        width: "12%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm">
            {record.visitorInfo?.country || "N/A"}
          </span>
        ),
        responsive: ["sm", "md", "lg", "xl"],
      },
      {
        title: "Device",
        key: "device",
        width: "12%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm">
            {record.visitorInfo?.device || "N/A"}
          </span>
        ),
        responsive: ["sm", "md", "lg", "xl"],
      },
      {
        title: "Browser",
        key: "browser",
        width: "15%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm">
            {record.visitorInfo?.browser || "N/A"}
          </span>
        ),
        responsive: ["md", "lg", "xl"],
      },
      {
        title: "Pages",
        key: "pages",
        width: "10%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm">
            {record.pagesViewed.length} page
            {record.pagesViewed.length === 1 ? "" : "s"}
          </span>
        ),
        responsive: ["xs", "sm", "md", "lg", "xl"],
      },
      {
        title: "Chats",
        key: "chats",
        width: "10%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm">
            {record.chats.length} chat{record.chats.length === 1 ? "" : "s"}
          </span>
        ),
        responsive: ["xs", "sm", "md", "lg", "xl"],
      },
      {
        title: "First Seen",
        key: "firstSeen",
        width: "18%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm whitespace-nowrap">
            {record.visitorInfo?.firstSeen
              ? formatDate(record.visitorInfo.firstSeen)
              : "N/A"}
          </span>
        ),
        responsive: ["lg", "xl"],
        sorter: (a, b) => {
          const aDate = a.visitorInfo?.firstSeen
            ? new Date(a.visitorInfo.firstSeen).getTime()
            : 0;
          const bDate = b.visitorInfo?.firstSeen
            ? new Date(b.visitorInfo.firstSeen).getTime()
            : 0;
          return aDate - bDate;
        },
      },
      {
        title: "Last Seen",
        key: "lastSeen",
        width: "18%",
        render: (_: unknown, record: Visitor) => (
          <span className="text-slate-600 text-xs sm:text-sm whitespace-nowrap">
            {record.visitorInfo?.lastSeen
              ? formatDate(record.visitorInfo.lastSeen)
              : "N/A"}
          </span>
        ),
        responsive: ["lg", "xl"],
        sorter: (a, b) => {
          const aDate = a.visitorInfo?.lastSeen
            ? new Date(a.visitorInfo.lastSeen).getTime()
            : 0;
          const bDate = b.visitorInfo?.lastSeen
            ? new Date(b.visitorInfo.lastSeen).getTime()
            : 0;
          return aDate - bDate;
        },
      },
    ],
    []
  );

  const paginationConfig = useMemo(
    () => ({
      current: currentPage,
      pageSize,
      total,
      showSizeChanger: !isMobile,
      pageSizeOptions: PAGE_SIZE_OPTIONS,
      showTotal: (paginationTotal: number, range: [number, number]) =>
        `${range[0]}-${range[1]} of ${paginationTotal} visitor${
          paginationTotal === 1 ? "" : "s"
        }`,
      onChange: handlePageChange,
      onShowSizeChange: handlePageSizeChange,
      responsive: true,
      simple: isMobile,
      className: "pagination-responsive",
    }),
    [currentPage, pageSize, total, isMobile, handlePageChange, handlePageSizeChange]
  );

  return (
    <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3">
          <p className="text-xs sm:text-sm font-medium text-rose-800">
            Error: {error}
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <ConfigProvider
          theme={{
            token: {
              borderRadius: 8,
              colorPrimary: "#6366f1",
            },
          }}
        >
          {visitors.length === 0 && !loading ? (
            <div className="p-4 sm:p-6 md:p-8">
              <EmptyState
                title="No visitors found"
                message="Visitor data will appear here as visitors interact with your website."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-full px-3 pb-4 sm:px-4 sm:pb-6 md:px-6">
                <Table
                  columns={columns}
                  dataSource={visitors}
                  rowKey="sessionId"
                  loading={loading}
                  pagination={paginationConfig}
                  scroll={{ x: "max-content" }}
                  className="ant-table-responsive"
                  size={isMobile ? "small" : "middle"}
                />
              </div>
            </div>
          )}
        </ConfigProvider>
      </div>
    </main>
  );
}
