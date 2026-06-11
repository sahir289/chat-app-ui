"use client";

import { motion } from "framer-motion";

export default function CTAButtons() {
  return (
    <div className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
      <motion.a
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        href="/auth/register"
        className="hero-cta-solid inline-flex items-center justify-center rounded-[14px] px-6 py-2 text-[15px] font-medium text-[#242424] sm:text-[16px]"
      >
        Get Started Free
      </motion.a>

      {/* <motion.a
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        href="/auth/login"
        className="hero-cta-outline inline-flex items-center justify-center rounded-[14px] px-6 py-2 text-[15px] font-medium text-[#242424] sm:text-[16px]"
      >
        Book a Demo
      </motion.a> */}
    </div>
  );
}
