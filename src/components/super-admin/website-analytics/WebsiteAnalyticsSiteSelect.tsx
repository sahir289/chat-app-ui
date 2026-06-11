"use client";

import { Select } from "antd";
import { Globe } from "lucide-react";

import {
    WEBSITE_ANALYTICS_SITE_OPTIONS,
    type WebsiteAnalyticsSiteId,
} from "./types";
import { useWebsiteAnalyticsSite } from "./WebsiteAnalyticsSiteContext";

type WebsiteAnalyticsSiteSelectProps = {
    className?: string;
};

export function WebsiteAnalyticsSiteSelect({ className }: WebsiteAnalyticsSiteSelectProps) {
    const { site, setSite } = useWebsiteAnalyticsSite();

    return (
        <div className={className}>
            <label htmlFor="website-analytics-site-select" className="mb-1.5 block text-xs font-medium text-slate-500">
                Website
            </label>
            <Select
                id="website-analytics-site-select"
                aria-label="Select website analytics source"
                size="large"
                value={site}
                onChange={(value: WebsiteAnalyticsSiteId) => setSite(value)}
                options={WEBSITE_ANALYTICS_SITE_OPTIONS.map((option) => ({
                    value: option.id,
                    label: option.label,
                }))}
                prefix={<Globe className="h-4 w-4 text-slate-400" />}
                className="min-w-[240px] [&_.ant-select-selector]:!h-10 [&_.ant-select-selector]:!rounded-xl [&_.ant-select-selector]:!border-slate-200 [&_.ant-select-selector]:!bg-white [&_.ant-select-selector]:!px-3 [&_.ant-select-selector]:!shadow-sm hover:[&_.ant-select-selector]:!border-[var(--color-primary)] focus-within:[&_.ant-select-selector]:!border-[var(--color-primary)] [&_.ant-select-selection-item]:!leading-10"
                classNames={{ popup: { root: "!rounded-xl" } }}
                getPopupContainer={() => document.body}
                listHeight={280}
                popupMatchSelectWidth={false}
            />
        </div>
    );
}
