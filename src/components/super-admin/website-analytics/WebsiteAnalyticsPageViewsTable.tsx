"use client";

import Link from "next/link";
import { ConfigProvider, Table, Typography } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";

import { formatDateTime } from "@/components/super-admin/utils";
import type {
    WebsiteAnalyticsPageView,
    WebsiteAnalyticsPagination,
} from "./types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS,
    WEBSITE_ANALYTICS_ROUTES,
    type WebsiteAnalyticsSiteId,
} from "./types";

type WebsiteAnalyticsPageViewsTableProps = {
    loading: boolean;
    pageViews: WebsiteAnalyticsPageView[];
    pagination: WebsiteAnalyticsPagination;
    site: WebsiteAnalyticsSiteId;
    onPaginationChange: (page: number, limit: number) => void;
};

export function WebsiteAnalyticsPageViewsTable({
    loading,
    pageViews,
    pagination,
    site,
    onPaginationChange,
}: WebsiteAnalyticsPageViewsTableProps) {
    const columns: ColumnsType<WebsiteAnalyticsPageView> = [
        {
            title: "Visitor",
            dataIndex: "visitorId",
            key: "visitorId",
            render: (visitorId: string) => (
                <Link
                    href={`${WEBSITE_ANALYTICS_ROUTES.visitorDetail(visitorId)}?${appendWebsiteAnalyticsSiteParam(new URLSearchParams(), site).toString()}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[var(--color-primary)] hover:underline"
                >
                    <Typography.Text code className="text-xs">
                        {visitorId.slice(0, 12)}…
                    </Typography.Text>
                </Link>
            ),
        },
        {
            title: "Path",
            dataIndex: "path",
            key: "path",
            render: (path: string) => (
                <Typography.Text className="break-all">{path}</Typography.Text>
            ),
        },
        {
            title: "Viewed at",
            dataIndex: "viewedAt",
            key: "viewedAt",
            render: (v: string) => formatDateTime(v),
        },
        {
            title: "Referrer",
            dataIndex: "referrer",
            key: "referrer",
            render: (v: string | null) => (
                <Typography.Text type="secondary" className="break-all text-xs">
                    {v || "—"}
                </Typography.Text>
            ),
        },
    ];

    const tablePagination: TablePaginationConfig = {
        current: pagination.page,
        pageSize: pagination.limit,
        total: pagination.total,
        showSizeChanger: true,
        pageSizeOptions: [...WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS],
        showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} page view${total === 1 ? "" : "s"}`,
    };

    const handleTableChange = (nextPagination: TablePaginationConfig) => {
        const nextPage = nextPagination.current ?? pagination.page;
        const nextLimit = nextPagination.pageSize ?? pagination.limit;
        if (nextPage === pagination.page && nextLimit === pagination.limit) {
            return;
        }
        onPaginationChange(nextPage, nextLimit);
    };

    return (
        <ConfigProvider
            theme={{
                components: {
                    Table: {
                        headerBg: "#f8fafc",
                    },
                },
            }}
        >
            <Table
                rowKey="id"
                loading={loading}
                columns={columns}
                dataSource={pageViews}
                pagination={tablePagination}
                onChange={handleTableChange}
                scroll={{ x: true }}
            />
        </ConfigProvider>
    );
}
