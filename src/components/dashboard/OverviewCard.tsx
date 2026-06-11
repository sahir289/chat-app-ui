"use client";

import React from "react";
import { motion } from "framer-motion";

interface OverviewCardProps {
  title: string;
  count: number;
  icon: React.ReactNode;
  displayValue?: string;
  onClick?: () => void;
  clickable?: boolean;
}

export const OverviewCard: React.FC<OverviewCardProps> = ({
  title,
  count,
  icon,
  displayValue,
  onClick,
  clickable = false,
}) => {
  const display = displayValue ?? count.toString();

  return (
    <motion.div
      onClick={clickable && onClick ? onClick : undefined}
      whileHover={{
        boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -2px rgb(0 0 0 / 0.04)",
      }}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:border-slate-300 sm:p-5 ${
        clickable && onClick ? "cursor-pointer hover:bg-slate-50/80" : ""
      }`}
    >
      <div className="absolute top-0 right-0 h-32 w-32 -translate-y-1/2 translate-x-1/2 rounded-full bg-linear-to-br from-(--color-primary)/6 to-transparent blur-2xl" />

      <div className="relative flex items-start justify-between gap-2 sm:gap-3">
        <div className="flex-1 min-w-0">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {title}
          </p>
          <p className="font-[family-name:var(--font-heading)] text-[1.75rem] font-semibold tracking-[-0.04em] text-slate-900 sm:text-[2rem]">{display}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-light)] text-white shadow-md shadow-amber-500/25 transition-shadow group-hover:shadow-lg group-hover:shadow-amber-500/35 sm:h-12 sm:w-12">
          {icon}
        </div>
      </div>
    </motion.div>
  );
};
