"use client";

import { motion } from "framer-motion";
import { Activity, BarChart3 } from "lucide-react";
import { DatePicker } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

type PlatformOverviewHeaderProps = {
  dateRange: [Dayjs | null, Dayjs | null];
  onDateRangeChange: (range: [Dayjs | null, Dayjs | null]) => void;
  onClearDateFilter: () => void;
};

export function PlatformOverviewHeader({
  dateRange,
  onDateRangeChange,
  onClearDateFilter,
}: PlatformOverviewHeaderProps) {
  const hasDateFilter = dateRange[0] !== null || dateRange[1] !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="mb-3 flex items-center gap-2 sm:gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white shadow-lg sm:h-12 sm:w-12">
          <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            Platform Overview
          </h1>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-600 sm:text-sm">
            <Activity className="h-3 w-3 shrink-0 text-[var(--color-primary-light)] sm:h-4 sm:w-4" />
            <span className="truncate">Real-time platform statistics and insights</span>
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <RangePicker
          value={dateRange[0] && dateRange[1] ? [dateRange[0], dateRange[1]] : null}
          onChange={(dates) => {
            if (dates?.[0] && dates?.[1]) {
              onDateRangeChange([dates[0], dates[1]]);
              return;
            }
            onDateRangeChange([null, null]);
          }}
          disabledDate={(current, { from }) => {
            if (!current) return false;
            if (current.isAfter(dayjs(), "day")) return true;
            if (from) return current.isBefore(from, "day");
            return false;
          }}
          format="YYYY-MM-DD"
          placeholder={["Start Date", "End Date"]}
          style={{ width: 260 }}
          allowClear
          maxDate={dayjs()}
        />
        {hasDateFilter && (
          <button
            onClick={onClearDateFilter}
            className="inline-flex items-center justify-center rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            Clear Date Filter
          </button>
        )}
      </div>
    </motion.div>
  );
}
