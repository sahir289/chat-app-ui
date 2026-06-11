"use client";

import { Clock3, TrendingUp, Zap } from "lucide-react";
import { motion } from "framer-motion";
import StatItem from "./StatItem";

export default function StatsBar() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: "easeOut", delay: 0.72 }}
      className="absolute bottom-0 left-0 z-30 w-full bg-[#242424] px-6 py-[19px]"
    >
      <div className="mx-auto flex flex-col md:flex-row justify-between items-center max-w-[85%] gap-5">
        <StatItem
          icon={<Zap className="h-[30px] w-[30px]" />}
          label="3X Faster Response Time"
        />

        <StatItem
          icon={<TrendingUp className="h-[31px] w-[31px]" />}
          label="Higher Lead Conversion"
        />

        <StatItem
          icon={<Clock3 className="h-[31px] w-[31px]" />}
          label="24/7 Automated Engagement"
        />
      </div>
    </motion.section>
  );
}