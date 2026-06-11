"use client";

import { Sparkline } from "./Sparkline";

export function KpiCard({
  label,
  value,
  helper,
  trend,
}: {
  label: string;
  value: string | number;
  helper?: string;
  trend?: { x: string; y: number }[];
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-px hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
          {helper ? <div className="mt-1 text-xs text-slate-500">{helper}</div> : null}
        </div>

        <div className="flex flex-col items-end gap-2">
          {trend && trend.length > 0 ? <Sparkline data={trend} /> : null}
        </div>
      </div>
    </div>
  );
}

