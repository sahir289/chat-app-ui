"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, ConfigProvider, Empty, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";

import { formatDateTime } from "@/components/super-admin/utils";
import type {
    WebsiteAnalyticsDecryptIpResponse,
    WebsiteAnalyticsIpHistory,
} from "./types";
import { WEBSITE_ANALYTICS_API } from "./types";
import { useWebsiteAnalyticsSite } from "./WebsiteAnalyticsSiteContext";
import { authGet } from "@/utils/authClient";

type IpRow = WebsiteAnalyticsIpHistory & { displayIp: string };

type WebsiteAnalyticsIpHistorySectionProps = {
    ipHistory: WebsiteAnalyticsIpHistory[];
};

export function WebsiteAnalyticsIpHistorySection({
    ipHistory,
}: WebsiteAnalyticsIpHistorySectionProps) {
    const { site } = useWebsiteAnalyticsSite();
    const [rows, setRows] = useState<IpRow[]>(
        ipHistory.map((row) => ({ ...row, displayIp: row.maskedIp }))
    );
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        setRows(ipHistory.map((row) => ({ ...row, displayIp: row.maskedIp })));
        setLoadingId(null);
        setErrors({});
    }, [ipHistory]);

    const revealIp = useCallback(async (ipHistoryId: string) => {
        setLoadingId(ipHistoryId);
        setErrors((prev) => {
            const next = { ...prev };
            delete next[ipHistoryId];
            return next;
        });

        const result = await authGet<WebsiteAnalyticsDecryptIpResponse>(
            WEBSITE_ANALYTICS_API.decryptIp(ipHistoryId, site)
        );

        setLoadingId(null);

        if (result.error || !result.data?.rawIp) {
            setErrors((prev) => ({
                ...prev,
                [ipHistoryId]: result.error || "Failed to decrypt IP",
            }));
            return;
        }

        const rawIp = result.data.rawIp;
        setRows((prev) =>
            prev.map((row) =>
                row.id === ipHistoryId ? { ...row, displayIp: rawIp } : row
            )
        );
    }, [site]);

    const columns: ColumnsType<IpRow> = [
        {
            title: "IP",
            key: "ip",
            render: (_, record) => (
                <div className="flex flex-col gap-1">
                    <Typography.Text code>{record.displayIp}</Typography.Text>
                    {errors[record.id] ? (
                        <Typography.Text type="danger" className="text-xs">
                            {errors[record.id]}
                        </Typography.Text>
                    ) : null}
                </div>
            ),
        },
        {
            title: "Country",
            dataIndex: "country",
            key: "country",
            render: (v: string | null) => v || "—",
        },
        {
            title: "City",
            dataIndex: "city",
            key: "city",
            render: (v: string | null) => v || "—",
        },
        {
            title: "Seen",
            dataIndex: "seenCount",
            key: "seenCount",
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
        {
            title: "",
            key: "actions",
            render: (_, record) => {
                const revealed = record.displayIp !== record.maskedIp;
                if (!record.hasEncryptedIp || revealed) {
                    return null;
                }
                return (
                    <Button
                        size="small"
                        loading={loadingId === record.id}
                        onClick={() => void revealIp(record.id)}
                    >
                        Show IP
                    </Button>
                );
            },
        },
    ];

    if (ipHistory.length === 0) {
        return (
            <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No IP history for this visitor."
                className="py-8"
            />
        );
    }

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
            <Table rowKey="id" columns={columns} dataSource={rows} pagination={false} />
        </ConfigProvider>
    );
}
