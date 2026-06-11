"use client";

import { TargetCardData } from "@/constants/data";
import { motion } from "framer-motion";
import { TargetCard } from "./TargetCard";

export function WhoIsThisFor() {
  return (
    <section id="who-is-this-for" className="bg-white py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[85%]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-14"
        >
          <h2 className="text-3xl font-bold tracking-tight text-[#292555] sm:text-4xl lg:text-5xl font-[family-name:var(--font-heading)]">
            Built for teams that need faster support
          </h2>
          <p className="mt-4 text-base text-[#292555]/75 sm:text-lg font-[family-name:var(--font-body)]">
            Start free and scale when your support volume grows.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TargetCardData.map((target, index) => (
            <TargetCard
              key={index}
              icon={target.icon}
              title={target.title}
              description={target.description}
              perfectFor={target.perfectFor}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
