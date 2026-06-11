"use client";

import { useRouter } from "next/navigation";
import { ConfigProvider, Table } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";

import { formatDateTime } from "@/components/super-admin/utils";
import type { WebsiteAnalyticsPagination, WebsiteAnalyticsVisitor } from "./types";
import {
    appendWebsiteAnalyticsSiteParam,
    WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS,
    WEBSITE_ANALYTICS_ROUTES,
    type WebsiteAnalyticsSiteId,
} from "./types";

type WebsiteAnalyticsVisitorsTableProps = {
    loading: boolean;
    visitors: WebsiteAnalyticsVisitor[];
    pagination: WebsiteAnalyticsPagination;
    site: WebsiteAnalyticsSiteId;
    onPaginationChange: (page: number, limit: number) => void;
};

export function WebsiteAnalyticsVisitorsTable({
    loading,
    visitors,
    pagination,
    site,
    onPaginationChange,
}: WebsiteAnalyticsVisitorsTableProps) {
    const router = useRouter();

    const columns: ColumnsType<WebsiteAnalyticsVisitor> = [
        {
            title: "Visitor ID",
            dataIndex: "id",
            key: "id",
            render: (id: string) => (
                <span className="font-mono text-xs text-slate-700">{id.slice(0, 12)}…</span>
            ),
        },
        {
            title: "Country",
            dataIndex: "country",
            key: "country",
            render: (v: string | null) => v || "—",
        },
        {
            title: "Region",
            dataIndex: "region",
            key: "region",
            render: (v: string | null) => v || "—",
        },
        {
            title: "City",
            dataIndex: "city",
            key: "city",
            render: (v: string | null) => v || "—",
        },
        {
            title: "Device",
            dataIndex: "deviceType",
            key: "deviceType",
        },
        {
            title: "Browser",
            dataIndex: "browser",
            key: "browser",
            render: (v: string | null) => v || "—",
        },
        {
            title: "OS",
            dataIndex: "os",
            key: "os",
            render: (v: string | null) => v || "—",
        },
        {
            title: "Page views",
            dataIndex: "pageViewCount",
            key: "pageViewCount",
            sorter: (a, b) => a.pageViewCount - b.pageViewCount,
        },
        {
            title: "First seen",
            dataIndex: "firstSeenAt",
            key: "firstSeenAt",
            render: (v: string) => formatDateTime(v),
        },
        {
            title: "Last seen",
            dataIndex: "lastSeenAt",
            key: "lastSeenAt",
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
            `${range[0]}-${range[1]} of ${total} visitor${total === 1 ? "" : "s"}`,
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
                dataSource={visitors}
                pagination={tablePagination}
                onChange={handleTableChange}
                onRow={(record) => ({
                    onClick: () => {
                        const params = appendWebsiteAnalyticsSiteParam(new URLSearchParams(), site);
                        router.push(
                            `${WEBSITE_ANALYTICS_ROUTES.visitorDetail(record.id)}?${params.toString()}`
                        );
                    },
                    className: "cursor-pointer",
                })}
                scroll={{ x: true }}
            />
        </ConfigProvider>
    );
}
