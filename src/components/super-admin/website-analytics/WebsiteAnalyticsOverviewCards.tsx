"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    BarChart3,
    Eye,
    FileText,
    Globe,
    Monitor,
    Smartphone,
    Users,
} from "lucide-react";

import { Card } from "@/components/shared/Card";
import { PlatformStatCard } from "@/components/super-admin/PlatformStatCard";
import type { WebsiteAnalyticsOverview } from "./types";
import { WEBSITE_ANALYTICS_ROUTES } from "./types";

type WebsiteAnalyticsOverviewCardsProps = {
    data: WebsiteAnalyticsOverview;
};

function BreakdownRow({
    label,
    count,
    max,
}: {
    label: string;
    count: number;
    max: number;
}) {
    const width = max > 0 ? Math.max((count / max) * 100, 4) : 0;

    return (
        <li className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate font-medium text-slate-700">{label}</span>
                <span className="shrink-0 tabular-nums text-slate-500">{count.toLocaleString()}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                    className="h-full rounded-full bg-[var(--color-primary)]/75 transition-all duration-500"
                    style={{ width: `${width}%` }}
                />
            </div>
        </li>
    );
}

function BreakdownCard({
    title,
    icon,
    rows,
    emptyLabel,
    getLabel,
}: {
    title: string;
    icon: ReactNode;
    rows: Array<{ count: number } & Record<string, string | number>>;
    emptyLabel: string;
    getLabel: (row: (typeof rows)[number]) => string;
}) {
    const max = rows.reduce((acc, row) => Math.max(acc, row.count), 0);

    return (
        <Card className="!p-0 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                    {icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            </div>
            <div className="px-5 py-4">
                {rows.length === 0 ? (
                    <p className="text-sm text-slate-500">{emptyLabel}</p>
                ) : (
                    <ul className="space-y-3">
                        {rows.map((row, index) => (
                            <BreakdownRow
                                key={`${getLabel(row)}-${index}`}
                                label={getLabel(row)}
                                count={row.count}
                                max={max}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </Card>
    );
}

const NAV_ITEMS = [
    {
        href: WEBSITE_ANALYTICS_ROUTES.visitors,
        label: "Visitors",
        icon: Users,
    },
    {
        href: WEBSITE_ANALYTICS_ROUTES.topPages,
        label: "Top pages",
        icon: FileText,
    },
    {
        href: WEBSITE_ANALYTICS_ROUTES.pageViews,
        label: "Page views",
        icon: Eye,
    },
] as const;

export function WebsiteAnalyticsOverviewCards({ data }: WebsiteAnalyticsOverviewCardsProps) {
    const router = useRouter();

    const allTimeStats: Array<{
        title: string;
        value: number;
        icon: ReactNode;
        onClick?: () => void;
        subtitle?: string;
    }> = [
        {
            title: "Total visitors",
            value: data.totals.visitors,
            icon: <Users className="h-6 w-6" />,
            onClick: () => router.push(WEBSITE_ANALYTICS_ROUTES.visitors),
        },
        {
            title: "Sessions",
            value: data.totals.sessions,
            icon: <BarChart3 className="h-6 w-6" />,
        },
        {
            title: "Page views",
            value: data.totals.pageViews,
            icon: <Eye className="h-6 w-6" />,
            onClick: () => router.push(WEBSITE_ANALYTICS_ROUTES.pageViews),
        },
        {
            title: "Bot visitors",
            value: data.totals.botVisitors,
            icon: <Monitor className="h-6 w-6" />,
            subtitle: data.excludeBots ? "Bots excluded from totals" : undefined,
        },
    ];

    const recentStats = [
        {
            title: "Visitors (24h)",
            value: data.recent.visitorsLast24h,
            icon: <Users className="h-6 w-6" />,
        },
        {
            title: "Visitors (7d)",
            value: data.recent.visitorsLast7d,
            icon: <Users className="h-6 w-6" />,
        },
        {
            title: "Sessions (24h)",
            value: data.recent.sessionsLast24h,
            icon: <BarChart3 className="h-6 w-6" />,
        },
        {
            title: "Page views (24h)",
            value: data.recent.pageViewsLast24h,
            icon: <Eye className="h-6 w-6" />,
        },
    ];

    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                {allTimeStats.map((stat, index) => (
                    <PlatformStatCard
                        key={stat.title}
                        title={stat.title}
                        value={stat.value}
                        icon={stat.icon}
                        subtitle={stat.subtitle}
                        onClick={stat.onClick}
                        delay={index * 0.05}
                    />
                ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                {recentStats.map((stat, index) => (
                    <PlatformStatCard
                        key={stat.title}
                        title={stat.title}
                        value={stat.value}
                        icon={stat.icon}
                        delay={0.2 + index * 0.05}
                    />
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
                <BreakdownCard
                    title="Top countries"
                    icon={<Globe className="h-4 w-4" />}
                    rows={data.topCountries}
                    emptyLabel="No country data yet."
                    getLabel={(row) => String(row.country)}
                />
                <BreakdownCard
                    title="Device breakdown"
                    icon={<Smartphone className="h-4 w-4" />}
                    rows={data.deviceBreakdown}
                    emptyLabel="No device data yet."
                    getLabel={(row) => String(row.deviceType)}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                    <Link
                        key={href}
                        href={href}
                        className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50/80 hover:shadow-md"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-light)] text-white shadow-md shadow-amber-500/20">
                            <Icon className="h-5 w-5" />
                        </div>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-[var(--color-primary)]">
                            {label}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]" />
                    </Link>
                ))}
            </div>
        </div>
    );
}
