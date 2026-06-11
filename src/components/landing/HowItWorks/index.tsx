"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { StepDetailData } from "@/constants/data";

const timelineSegments = [
  { startMinute: 0, duration: 1.2 },
  { startMinute: 1.2, duration: 1.1 },
  { startMinute: 2.3, duration: 1.5 },
  { startMinute: 3.8, duration: 2 },
];

const TOTAL_MINUTES = 6;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[85%]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-14"
        >
          <span className="inline-flex rounded-full border border-[#EAAA3C]/30 bg-[#EAAA3C]/14 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#292555] font-[family-name:var(--font-heading)]">
            Setup in minutes
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#292555] sm:text-4xl lg:text-5xl font-[family-name:var(--font-heading)]">
            Go live in four steps
          </h2>
          <p className="mt-4 text-base text-[#292555]/75 sm:text-lg font-[family-name:var(--font-body)]">
            From signup to your first customer conversation with a guided onboarding flow.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="overflow-hidden rounded-3xl border border-[#292555]/15 bg-white/95 shadow-[0_24px_60px_-36px_rgba(41,37,85,0.35)] backdrop-blur-sm"
        >
          <div className="grid gap-0 lg:grid-cols-[1.35fr_0.9fr]">
            <div className="p-5 sm:p-7 lg:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#292555]/60 font-[family-name:var(--font-heading)]">
                    Onboarding Timesheet
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#292555] sm:text-2xl font-[family-name:var(--font-heading)]">
                    Step-by-step progress mapped by minute
                  </h3>
                </div>
                <div className="rounded-xl border border-[#EAAA3C]/35 bg-[#EAAA3C]/12 px-4 py-2.5 text-right">
                  <p className="text-xs uppercase tracking-[0.08em] text-[#292555]/80 font-[family-name:var(--font-heading)]">Estimated Total</p>
                  <p className="text-xl font-bold text-[#292555] font-[family-name:var(--font-heading)]">5 to 6 min</p>
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="min-w-[640px]">
                  <div className="mb-3 grid grid-cols-[220px_minmax(0,1fr)]">
                    <span className="text-xs font-semibold uppercase tracking-[0.11em] text-[#292555]/60 font-[family-name:var(--font-heading)]">Step</span>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#292555]/60 font-[family-name:var(--font-heading)]">
                      {Array.from({ length: TOTAL_MINUTES + 1 }).map((_, minute) => (
                        <span key={minute}>
                          {minute}m
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#292555]/15 bg-[#292555]/[0.04]/80">
                    {StepDetailData.map((step, index) => {
                      const segment = timelineSegments[index];
                      const left = (segment.startMinute / TOTAL_MINUTES) * 100;
                      const width = (segment.duration / TOTAL_MINUTES) * 100;
                      const end = ((segment.startMinute + segment.duration) / TOTAL_MINUTES) * 100;

                      return (
                        <div
                          key={step.number}
                          className="grid grid-cols-[220px_minmax(0,1fr)] items-center gap-4 border-b border-[#292555]/15 px-4 py-4 last:border-b-0"
                        >
                          <div className="pr-2">
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#292555] text-xs font-bold text-white font-[family-name:var(--font-heading)]">
                                {step.number}
                              </span>
                              <div>
                                <p className="text-sm font-semibold text-[#292555] font-[family-name:var(--font-heading)]">{step.title}</p>
                                <p className="mt-0.5 line-clamp-2 text-xs text-[#292555]/75 font-[family-name:var(--font-body)]">{step.description}</p>
                              </div>
                            </div>
                          </div>

                          <div className="relative h-12">
                            <div className="absolute inset-y-0 left-0 right-0">
                              <div className="grid h-full grid-cols-6">
                                {Array.from({ length: TOTAL_MINUTES }).map((_, minute) => (
                                  <div key={minute} className="border-r border-dashed border-[#292555]/25 last:border-r-0" />
                                ))}
                              </div>
                            </div>

                            <div className="absolute left-0 right-0 top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-[#292555]/15" />
                            <div
                              className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-[#EAAA3C] shadow-sm"
                              style={{ left: `${left}%`, width: `${width}%` }}
                            />
                            <span
                              className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-2 border-white bg-[#292555] shadow-sm"
                              style={{ left: `calc(${end}% - 8px)` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-[#292555]/15 bg-[#292555]/[0.04] p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292555]/60 font-[family-name:var(--font-heading)]">Live Flow Preview</p>
              <h3 className="mt-1 text-xl font-bold text-[#292555] font-[family-name:var(--font-heading)]">What you see at each stage</h3>

              <div className="mt-5 space-y-4">
                {StepDetailData.map((step, index) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: index * 0.06 }}
                    viewport={{ once: true }}
                    className="relative pl-11"
                  >
                    {index < StepDetailData.length - 1 && (
                      <span className="absolute left-[17px] top-10 h-[calc(100%-8px)] w-px bg-[#292555]/25" />
                    )}
                    <span className="absolute left-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#292555]/75 shadow-sm ring-1 ring-[#292555]/15 [&>svg]:h-4 [&>svg]:w-4">
                      {step.icon}
                    </span>
                    <p className="text-sm font-semibold text-[#292555] font-[family-name:var(--font-heading)]">{step.whatYouSee}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#292555]/75 font-[family-name:var(--font-body)]">{step.microcopy}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          viewport={{ once: true }}
          className="mt-8 rounded-2xl border border-[#292555]/15 bg-[#292555]/[0.04] p-6 text-center sm:p-8"
        >
          <h3 className="text-2xl font-bold text-[#292555] font-[family-name:var(--font-heading)]">Typical setup time: 5 to 6 minutes</h3>
          <p className="mt-2 text-[#292555]/75 font-[family-name:var(--font-body)]">
            Start free and publish your first assistant today.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/auth/register"
              className="landing-cta-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-md shadow-[#292555]/20 transition-colors font-[family-name:var(--font-heading)] [&>svg]:text-white"
            >
              Create Free Account
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/#how-it-works"
              className="landing-cta-secondary inline-flex items-center rounded-xl px-7 py-3.5 text-sm font-semibold transition-colors font-[family-name:var(--font-heading)]"
            >
              View Full Implementation
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
