"use client";

import type { ReactNode } from "react";
import { ConfigProvider, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";

import { Card } from "@/components/shared/Card";
import { formatDateTime } from "@/components/super-admin/utils";
import { WebsiteAnalyticsIpHistorySection } from "./WebsiteAnalyticsIpHistorySection";
import { WebsiteAnalyticsVisitorPageViewsSection } from "./WebsiteAnalyticsVisitorPageViewsSection";
import type {
    WebsiteAnalyticsSession,
    WebsiteAnalyticsVisitorDetailResponse,
} from "./types";

type WebsiteAnalyticsVisitorDetailViewProps = {
    data: WebsiteAnalyticsVisitorDetailResponse;
};

function SectionCard({
    title,
    extra,  
    children,
    flush = false,
}: {
    title: string;
    extra?: ReactNode;
    children: ReactNode;
    flush?: boolean;
}) {
    return (
        <Card className="!p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                {extra}
            </div>
            <div className={flush ? undefined : "px-5 py-4"}>{children}</div>
        </Card>
    );
}

function ProfileField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
            <Typography.Text type="secondary" className="mb-1 block text-xs font-medium uppercase tracking-wide">
                {label}
            </Typography.Text>
            <div className="text-sm text-slate-900">{children}</div>
        </div>
    );
}

export function WebsiteAnalyticsVisitorDetailView({
    data,
}: WebsiteAnalyticsVisitorDetailViewProps) {
    const { visitor, ipHistory, recentSessions } = data;

    const sessionColumns: ColumnsType<WebsiteAnalyticsSession> = [
        { title: "Session", dataIndex: "sessionKey", key: "sessionKey" },
        { title: "Device", dataIndex: "deviceType", key: "deviceType" },
        {
            title: "Started",
            dataIndex: "startedAt",
            key: "startedAt",
            render: (v: string) => formatDateTime(v),
        },
        {
            title: "Last seen",
            dataIndex: "lastSeenAt",
            key: "lastSeenAt",
            render: (v: string) => formatDateTime(v),
        },
    ];

    return (
        <div className="flex flex-col gap-5">
            <SectionCard title="Visitor profile">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <ProfileField label="ID">
                        <Typography.Text code copyable>
                            {visitor.id}
                        </Typography.Text>
                    </ProfileField>
                    <ProfileField label="Country / Region / City">
                        {[visitor.country, visitor.region, visitor.city].filter(Boolean).join(", ") || "—"}
                    </ProfileField>
                    <ProfileField label="Device">{visitor.deviceType}</ProfileField>
                    <ProfileField label="Browser / OS">
                        {[visitor.browser, visitor.os].filter(Boolean).join(" · ") || "—"}
                    </ProfileField>
                    <ProfileField label="Landing page">
                        <Typography.Text className="break-all">
                            {visitor.landingPage || visitor.firstPage || "—"}
                        </Typography.Text>
                    </ProfileField>
                    <ProfileField label="Referrer">
                        <Typography.Text className="break-all">
                            {visitor.referrer || "—"}
                        </Typography.Text>
                    </ProfileField>
                    <ProfileField label="UTM">
                        {[visitor.utmSource, visitor.utmMedium, visitor.utmCampaign]
                            .filter(Boolean)
                            .join(" / ") || "—"}
                    </ProfileField>
                    <ProfileField label="First / last seen">
                        {formatDateTime(visitor.firstSeenAt)} — {formatDateTime(visitor.lastSeenAt)}
                    </ProfileField>
                    <ProfileField label="Visits / page views">
                        {visitor.visitCount} / {visitor.pageViewCount}
                    </ProfileField>
                </div>
            </SectionCard>

            <SectionCard
                title="IP history"
                extra={
                    <Typography.Text type="secondary" className="text-xs">
                        IPs are masked until you choose to reveal them.
                    </Typography.Text>
                }
                flush
            >
                <WebsiteAnalyticsIpHistorySection ipHistory={ipHistory} />
            </SectionCard>

            <SectionCard title="Recent sessions" flush>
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
                        columns={sessionColumns}
                        dataSource={recentSessions}
                        pagination={false}
                        scroll={{ x: true }}
                    />
                </ConfigProvider>
            </SectionCard>

            <SectionCard title="Page views" flush>
                <WebsiteAnalyticsVisitorPageViewsSection visitorId={visitor.id} />
            </SectionCard>
        </div>
    );
}
