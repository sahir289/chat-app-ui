"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export function CTA() {
  return (
    <section id="cta" className="bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55 }}
        viewport={{ once: true }}
        className="mx-auto w-full max-w-[90%]"
      >
        <div className="rounded-3xl bg-[#292555] px-6 py-12 text-center text-white shadow-xl shadow-[#292555]/30 sm:px-10 sm:py-14">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl font-[family-name:var(--font-heading)]">
            Ready to upgrade your support workflow?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base text-white/90 sm:text-lg font-[family-name:var(--font-body)]">
            Launch your AI support assistant today and start resolving customer questions faster.
          </p>

          <Link
            href="/auth/register"
            className="landing-cta-inverted mt-8 inline-flex items-center rounded-xl px-8 py-3.5 text-sm font-bold shadow-lg transition-colors font-[family-name:var(--font-heading)]"
          >
            Get Started Free
          </Link>

          <p className="mt-5 text-sm text-white/85 font-[family-name:var(--font-body)]">
            14-day free trial. No credit card required.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
