"use client";

import { ConfigProvider, Table, Typography } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";

import type { WebsiteAnalyticsPagination, WebsiteAnalyticsTopPage } from "./types";
import { WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS } from "./types";

type WebsiteAnalyticsTopPagesTableProps = {
    loading: boolean;
    pages: WebsiteAnalyticsTopPage[];
    pagination: WebsiteAnalyticsPagination;
    onPaginationChange: (page: number, limit: number) => void;
};

export function WebsiteAnalyticsTopPagesTable({
    loading,
    pages,
    pagination,
    onPaginationChange,
}: WebsiteAnalyticsTopPagesTableProps) {
    const columns: ColumnsType<WebsiteAnalyticsTopPage> = [
        {
            title: "Path",
            dataIndex: "path",
            key: "path",
            render: (path: string) => (
                <Typography.Text strong className="break-all">
                    {path}
                </Typography.Text>
            ),
        },
        {
            title: "Views",
            dataIndex: "views",
            key: "views",
            sorter: (a, b) => a.views - b.views,
            render: (views: number) => views.toLocaleString(),
        },
    ];

    const tablePagination: TablePaginationConfig = {
        current: pagination.page,
        pageSize: pagination.limit,
        total: pagination.total,
        showSizeChanger: true,
        pageSizeOptions: [...WEBSITE_ANALYTICS_PAGE_SIZE_OPTIONS],
        showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} path${total === 1 ? "" : "s"}`,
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
                rowKey="path"
                loading={loading}
                columns={columns}
                dataSource={pages}
                pagination={tablePagination}
                onChange={handleTableChange}
                scroll={{ x: true }}
            />
        </ConfigProvider>
    );
}
