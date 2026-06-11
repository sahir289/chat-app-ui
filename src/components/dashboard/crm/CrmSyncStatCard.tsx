"use client";

import { Card } from "antd";

type CrmSyncStatCardProps = {
  title: string;
  value: string;
  subtitle?: string;
  variant?: "default" | "danger" | "warning";
  className?: string;
};

export function CrmSyncStatCard({
  title,
  value,
  subtitle,
  variant = "default",
  className = "",
}: CrmSyncStatCardProps) {
  const borderClass =
    variant === "danger" ? "!border-rose-200" : variant === "warning" ? "!border-amber-200" : "";

  return (
    <Card size="small" className={`${borderClass} ${className}`.trim()}>
      <p className="text-[11px] text-slate-500">{title}</p>
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
      {subtitle ? <p className="mt-0.5 text-[10px] text-slate-400">{subtitle}</p> : null}
    </Card>
  );
}
