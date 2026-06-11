"use client";

import { useState } from "react";
import { Alert, ConfigProvider, Table, Typography } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";

import { formatDateTime } from "@/components/super-admin/utils";
import { useWebsiteAnalyticsPageViews } from "@/hooks/useWebsiteAnalyticsPageViews";
import type { WebsiteAnalyticsPageView } from "./types";
import {
    WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE,
    WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS,
} from "./types";
import { useWebsiteAnalyticsSite } from "./WebsiteAnalyticsSiteContext";

type WebsiteAnalyticsVisitorPageViewsSectionProps = {
    visitorId: string;
};

export function WebsiteAnalyticsVisitorPageViewsSection({
    visitorId,
}: WebsiteAnalyticsVisitorPageViewsSectionProps) {
    const { site } = useWebsiteAnalyticsSite();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(WEBSITE_ANALYTICS_DEFAULT_PAGE_SIZE);
    const { pageViews, pagination, loading, error } = useWebsiteAnalyticsPageViews(
        site,
        page,
        limit,
        {
            visitorId,
        }
    );

    const handlePaginationChange = (nextPage: number, nextLimit: number) => {
        if (nextLimit !== limit) {
            setLimit(nextLimit);
            setPage(1);
            return;
        }
        setPage(nextPage);
    };

    const columns: ColumnsType<WebsiteAnalyticsPageView> = [
        {
            title: "Path",
            dataIndex: "path",
            key: "path",
            render: (path: string) => (
                <Typography.Text className="break-all">{path}</Typography.Text>
            ),
        },
        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            render: (v: string | null) => v || "—",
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
        {
            title: "Viewed at",
            dataIndex: "viewedAt",
            key: "viewedAt",
            render: (v: string) => formatDateTime(v),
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
        handlePaginationChange(nextPage, nextLimit);
    };

    return (
        <div>
            {error ? (
                <div className="px-5 py-4">
                    <Alert type="error" title={error} showIcon />
                </div>
            ) : null}
            {!error ? (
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
            ) : null}
        </div>
    );
}
