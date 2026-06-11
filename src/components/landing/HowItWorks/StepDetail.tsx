"use client";

import { motion } from "framer-motion";
import { StepDetailProps } from "./types";

export function StepDetail({
  number,
  title,
  description,
  whatYouSee,
  microcopy,
  icon,
  index,
}: StepDetailProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      viewport={{ once: true }}
      className="rounded-3xl border border-[#292555]/15 bg-white p-5 shadow-sm transition-all hover:shadow-lg sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#292555] text-xl font-bold text-white shadow-md font-[family-name:var(--font-heading)]">
          {number}
        </div>

        <div className="flex-1">
          <div className="mb-2 flex items-center gap-3">
            <span className="text-2xl text-[#292555]/60">{icon}</span>
            <h3 className="text-xl font-bold text-[#292555] sm:text-2xl font-[family-name:var(--font-heading)]">{title}</h3>
          </div>
          <p className="text-sm leading-relaxed text-[#292555]/75 sm:text-base font-[family-name:var(--font-body)]">{description}</p>

          <div className="mt-4 rounded-2xl border border-[#292555]/15 bg-[#292555]/[0.04] p-4">
            <h4 className="mb-1 text-sm font-bold text-[#292555] font-[family-name:var(--font-heading)]">What you will see</h4>
            <p className="text-sm leading-relaxed text-[#292555]/85 font-[family-name:var(--font-body)]">{whatYouSee}</p>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#EAAA3C]/30 bg-[#EAAA3C]/14 p-3">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA3C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-sm text-[#292555]/85 font-[family-name:var(--font-body)]">{microcopy}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
