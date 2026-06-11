"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const capabilityPoints = [
  "Trained on your docs and FAQs",
  "Handles repetitive questions 24/7",
  "Escalates complex issues instantly",
  "Works with your existing support stack",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-white pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-28">
      <motion.div
        className="relative mx-auto grid w-full max-w-[85%] gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="text-center lg:text-left">
          <motion.div
            variants={itemVariants}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#EAAA3C]/30 bg-white/90 px-4 py-2 shadow-sm backdrop-blur"
          >
            <span className="h-2 w-2 rounded-full bg-[#EAAA3C] animate-pulse" />
            <span className="text-sm font-semibold text-[#292555]/85 font-[family-name:var(--font-heading)]">
              AI support built for modern teams
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-balance text-4xl font-bold leading-tight tracking-tight text-[#292555] sm:text-5xl lg:text-6xl font-[family-name:var(--font-heading)]"
          >
            Give every visitor
            <span className="block text-[#EAAA3C]">
              instant, accurate support
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#292555]/75 sm:text-lg lg:mx-0 font-[family-name:var(--font-body)]"
          >
            Train your assistant on your knowledge base, publish it on your website, and resolve common questions before they become tickets.
          </motion.p>
 
          <motion.div variants={itemVariants} className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/auth/register"
              className="landing-cta-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-lg shadow-[#292555]/25 transition-colors font-[family-name:var(--font-heading)]"
            >
              Start Free
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/#how-it-works"
              className="landing-cta-secondary inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-semibold transition-colors font-[family-name:var(--font-heading)]"
            >
              See Full Flow
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8 grid gap-3 text-left sm:grid-cols-2">
            {capabilityPoints.map((item) => (
              <div
                key={item}
                className="rounded-xl border border-[#292555]/15 bg-white/80 px-4 py-3 text-sm text-[#292555]/85 shadow-sm backdrop-blur font-[family-name:var(--font-body)]"
              >
                {item}
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className="relative mx-auto w-full max-w-xl">
          <div className="overflow-hidden rounded-3xl border border-[#EAAA3C]/30 bg-white/95 p-5 shadow-2xl shadow-[#292555]/15 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#292555] font-[family-name:var(--font-heading)]">Live Assistant Preview</p>
                <p className="text-xs text-[#292555]/60 font-[family-name:var(--font-body)]">Answering visitors in real time</p>
              </div>
              <span className="rounded-full border border-[#EAAA3C]/35 bg-[#EAAA3C]/14 px-2.5 py-1 text-xs font-semibold text-[#292555]">
                Online
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex justify-end">
                <div className="max-w-[84%] rounded-2xl rounded-tr-sm bg-[#292555] px-4 py-3 text-sm font-medium text-white shadow-md">
                  How long does setup usually take?
                </div>
              </div>
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#292555]/15 bg-[#292555]/[0.04] px-4 py-3 text-sm text-[#292555]/85">
                  Most teams go live in under 10 minutes. Just add your docs, copy one script tag, and publish.
                </div>
              </div>
              <div className="flex justify-end">
                <div className="max-w-[84%] rounded-2xl rounded-tr-sm bg-[#292555] px-4 py-3 text-sm font-medium text-white shadow-md">
                  Can it route complex issues to humans?
                </div>
              </div>
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#292555]/15 bg-[#292555]/[0.04] px-4 py-3 text-sm text-[#292555]/85">
                  Yes. It tags high-priority chats and escalates to your team with context and suggested replies.
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-xl border border-[#292555]/15 bg-[#292555]/[0.04] px-2.5 py-2.5 sm:px-3">
                <p className="text-[11px] text-[#292555]/60">Avg response</p>
                <p className="text-base font-bold text-[#292555] sm:text-lg">1.2s</p>
              </div>
              <div className="rounded-xl border border-[#292555]/15 bg-[#292555]/[0.04] px-2.5 py-2.5 sm:px-3">
                <p className="text-[11px] text-[#292555]/60">Auto-resolved</p>
                <p className="text-base font-bold text-[#292555] sm:text-lg">78%</p>
              </div>
              <div className="rounded-xl border border-[#292555]/15 bg-[#292555]/[0.04] px-2.5 py-2.5 sm:px-3">
                <p className="text-[11px] text-[#292555]/60">CSAT trend</p>
                <p className="text-base font-bold text-[#292555] sm:text-lg">+22%</p>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -bottom-6 -left-6 hidden rounded-2xl border border-[#EAAA3C]/30 bg-white/95 p-4 shadow-xl shadow-[#292555]/15 backdrop-blur md:block">
            <p className="text-xs uppercase tracking-[0.14em] text-[#292555]/60">Ticket volume</p>
            <p className="mt-1 text-xl font-bold text-[#292555]">-34%</p>
            <p className="text-xs text-[#292555]/60">after first 30 days</p>
          </div>

          <div className="pointer-events-none absolute -right-5 top-6 hidden rounded-2xl border border-[#EAAA3C]/30 bg-white/95 p-4 shadow-xl shadow-[#292555]/15 backdrop-blur md:block">
            <p className="text-xs uppercase tracking-[0.14em] text-[#292555]/60">Monthly chats</p>
            <p className="mt-1 text-xl font-bold text-[#292555]">12.8k</p>
            <p className="text-xs text-[#292555]/85">+18% MoM</p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
