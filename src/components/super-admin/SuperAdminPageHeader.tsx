"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type SuperAdminPageHeaderProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    count?: number | string;
    countLabel?: string;
    actions?: ReactNode;
};

export function SuperAdminPageHeader({
    icon: Icon,
    title,
    description,
    count,
    countLabel = "total",
    actions,
}: SuperAdminPageHeaderProps) {
    return (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-md sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        {title}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">{description}</p>
                </div>
            </div>

            {(count !== undefined || actions) && (
                <div className="flex flex-wrap items-center gap-3">
                    {count !== undefined && (
                        <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                            <Icon className="h-4 w-4 text-[var(--color-primary-light)]" />
                            <span className="text-sm font-semibold text-slate-900">{count}</span>
                            <span className="text-sm text-slate-500">{countLabel}</span>
                        </div>
                    )}
                    {actions}
                </div>
            )}
        </div>
    );
}
