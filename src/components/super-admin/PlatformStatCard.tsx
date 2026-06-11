"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export interface PlatformStatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  subtitle?: string;
  onClick?: () => void;
  delay?: number;
}

export function PlatformStatCard({
  title,
  value,
  icon,
  subtitle,
  onClick,
  delay = 0,
}: PlatformStatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      onClick={onClick}
      whileHover={
        onClick
          ? {
              boxShadow:
                "0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -2px rgb(0 0 0 / 0.04)",
            }
          : {}
      }
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 sm:p-5 hover:border-slate-300 ${
        onClick ? "cursor-pointer hover:bg-slate-50/80" : ""
      }`}
    >
      <div className="absolute top-0 right-0 h-32 w-32 -translate-y-1/2 translate-x-1/2 rounded-full bg-linear-to-br from-(--color-primary)/6 to-transparent blur-2xl" />

      <div className="relative flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {value.toLocaleString()}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          ) : null}
          {onClick && (
            <div className="mt-2 flex items-center gap-1 text-xs text-slate-500 transition-colors group-hover:text-[var(--color-primary)]">
              <span>View details</span>
              <ArrowRight className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-1" />
            </div>
          )}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-light)] text-white shadow-md shadow-amber-500/25 transition-shadow group-hover:shadow-lg group-hover:shadow-amber-500/35 sm:h-12 sm:w-12">
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
