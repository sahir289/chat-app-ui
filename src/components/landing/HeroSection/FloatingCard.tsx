"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

type FloatingCardProps = {
  children: ReactNode;
  className?: string;
};

/** Glass pill: bg #FFFFFF66, blur 20px, shadow per design; text #2D2D2D */
export default function FloatingCard({
  children,
  className = "",
}: FloatingCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.7 }}
      whileHover={{ y: -4 }}
      className={`absolute z-20 max-w-[calc(100%-1.5rem)] rounded-[14px] bg-[#FFFFFF66] px-6 py-2 text-center text-[12px] font-medium leading-snug tracking-[-0.02em] text-[#2D2D2D] shadow-[0px_0px_4px_0px_#0000001A] backdrop-blur-[20px] min-[400px]:max-w-none min-[400px]:whitespace-nowrap min-[400px]:text-[8px] md:text-[14px] sm:leading-normal lg:text-[15px] xl:text-[16px] ${className}`}
      style={{ WebkitBackdropFilter: "blur(20px)" }}
    >
      {children}
    </motion.div>
  );
}
