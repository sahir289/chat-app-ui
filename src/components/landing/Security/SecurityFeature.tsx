"use client";

import { motion } from "framer-motion";
import { SecurityFeatureProps } from "./types";

export function SecurityFeature({ icon, title, description, microcopy, index }: SecurityFeatureProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-[#292555]/15 bg-[#292555]/5 p-6 shadow-sm transition-all hover:border-[#EAAA3C]/35 hover:bg-white hover:shadow-xl"
    >
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-[#292555] text-white shadow-md shadow-[#292555]/20">
        {icon}
      </div>

      <h3 className="mb-2 text-lg font-bold text-[#292555] font-[family-name:var(--font-heading)]">{title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-[#292555]/75 sm:text-base font-[family-name:var(--font-body)]">{description}</p>

      <div className="flex items-start gap-2 rounded-xl border border-[#EAAA3C]/30 bg-[#EAAA3C]/14 p-3">
        <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#EAAA3C]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        <p className="text-sm text-[#292555]/85 font-[family-name:var(--font-body)]">{microcopy}</p>
      </div>
    </motion.div>
  );
}
