"use client";

import { SecurityFeatureData } from "@/constants/data";
import { motion } from "framer-motion";
import { SecurityFeature } from "./SecurityFeature";

export function Security() {
  return (
    <section id="security" className="bg-white py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[85%]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-14"
        >
          <span className="inline-flex rounded-full border border-[#EAAA3C]/30 bg-[#EAAA3C]/14 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#292555] font-[family-name:var(--font-heading)]">
            Security first
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#292555] sm:text-4xl lg:text-5xl font-[family-name:var(--font-heading)]">
            Built to keep your customer data safe
          </h2>
          <p className="mt-4 text-base text-[#292555]/75 sm:text-lg font-[family-name:var(--font-body)]">
            Protection at sign-in, in storage, and during every conversation.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {SecurityFeatureData.map((feature, index) => (
            <SecurityFeature
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              microcopy={feature.microcopy}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
