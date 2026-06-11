"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/shared/Card";

type SuperAdminEmptyCardProps = {
    icon: LucideIcon;
    title: string;
    message: string;
    action?: ReactNode;
};

export function SuperAdminEmptyCard({
    icon: Icon,
    title,
    message,
    action,
}: SuperAdminEmptyCardProps) {
    return (
        <Card>
            <div className="py-12 text-center">
                <Icon className="mx-auto mb-4 h-12 w-12 text-slate-300" />
                <p className="mb-1 text-sm font-medium text-slate-700">{title}</p>
                <p className="text-xs text-slate-500">{message}</p>
                {action ? <div className="mt-4">{action}</div> : null}
            </div>
        </Card>
    );
}
