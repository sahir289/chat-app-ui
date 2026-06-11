"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import FloatingCard from "./FloatingCard";

export default function HeroImages() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 35, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: "easeOut", delay: 0.42 }}
      className="support-engine-image relative mx-auto h-[255px] w-full max-w-[850px] md:h-[320px] lg:h-[420px]"
    >
      <Image
        src="/images/maskGroup.avif"
        alt="Golden decorative arch glow behind AI robot"
        width={880}
        height={620}
        priority
        className="absolute left-1/2 top-[10px] z-0 w-full -translate-x-1/2 object-contain sm:top-[4px] md:w-[90%] lg:w-[88%] xl:w-full"
      />

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0 z-10"
      >
        <Image
          src="/images/mitraVartaRobot.avif"
          alt="Yellow AI sales and support robot mascot"
          width={580}
          height={440}
          priority
          className="absolute left-1/2 top-[62px] w-[62%] max-w-[540px] -translate-x-1/2 object-contain drop-shadow-[0_26px_42px_rgba(255,179,0,0.24)] sm:top-[72px] sm:w-[64%] lg:top-[80px]"
        />
      </motion.div>

      <FloatingCard className="left-[max(0.1rem,0.2%)] top-[21%] sm:left-[4%] sm:top-[22%] lg:left-[max(0.5rem,12%)] lg:top-[32%]">
        No coding needed
      </FloatingCard>

      <FloatingCard className="right-[max(0.1rem,0.1%)] top-[50%] sm:right-[3.5%] sm:top-[59%] lg:right-[max(0.5rem,1.5%)] lg:top-[60%]">
        Set up in under 5 min
      </FloatingCard>
    </motion.div>
  );
}