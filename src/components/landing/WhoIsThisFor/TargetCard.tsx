"use client";

import { motion } from "framer-motion";
import { TargetCardProps } from "./types";

export function TargetCard({ icon, title, description, perfectFor, index }: TargetCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      viewport={{ once: true }}
      whileHover={{ y: -6 }}
      className="group relative rounded-2xl border border-[#292555]/15 bg-[#292555]/5 p-6 shadow-sm transition-all hover:border-[#EAAA3C]/40 hover:bg-white hover:shadow-xl"
    >
      <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-[#292555] text-white shadow-md shadow-[#292555]/20">
        {icon}
      </div>

      <h3 className="mb-2 text-xl font-bold text-[#292555] font-[family-name:var(--font-heading)]">{title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-[#292555]/75 font-[family-name:var(--font-body)]">{description}</p>

      <p className="text-sm font-semibold text-[#292555]/85 font-[family-name:var(--font-heading)]">
        Perfect for: <span className="font-medium text-[#292555]/85">{perfectFor}</span>
      </p>
    </motion.div>
  );
}
