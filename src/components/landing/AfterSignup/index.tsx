"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ActionCardProps } from "./types";

function ActionCard({ icon, title, description, visual, index }: ActionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      viewport={{ once: true }}
      whileHover={{ y: -6 }}
      className="rounded-2xl border border-[#292555]/15 bg-white p-6 shadow-sm transition-all hover:border-[#EAAA3C]/40 hover:shadow-xl"
    >
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-[#292555] text-white shadow-md shadow-[#292555]/20">
        {icon}
      </div>

      <h3 className="mb-2 text-xl font-bold text-[#292555] font-[family-name:var(--font-heading)]">{title}</h3>
      <p className="mb-4 text-sm leading-relaxed text-[#292555]/75 sm:text-base font-[family-name:var(--font-body)]">{description}</p>

      <div className="rounded-xl border border-[#292555]/15 bg-[#292555]/[0.04] p-4">
        <p className="text-sm text-[#292555]/75 font-[family-name:var(--font-body)]">{visual}</p>
      </div>
    </motion.div>
  );
}

export function AfterSignup() {
  const actions = [
    {
      icon: (
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      ),
      title: "Upload your knowledge",
      description: "Add PDFs, Word docs, or website URLs. The assistant learns from your content.",
      visual: "Document uploads with auto-indexing and training progress.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      ),
      title: "Customize the widget",
      description: "Set colors, add your logo, and define your greeting to match your brand.",
      visual: "Live style preview panel with instant updates.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      title: "Add it to your website",
      description: "Paste one script tag and the chatbot appears on your site instantly.",
      visual: "Simple embed snippet ready to copy.",
    },
    {
      icon: (
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      title: "Start handling real chats",
      description: "Test internally, then monitor live conversations from your dashboard.",
      visual: "Realtime thread list and response quality metrics.",
    },
  ];

  return (
    <section className="bg-[#292555]/[0.04] py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[85%]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-14"
        >
          <h2 className="text-3xl font-bold tracking-tight text-[#292555] sm:text-4xl lg:text-5xl font-[family-name:var(--font-heading)]">
            What you can do right after signup
          </h2>
          <p className="mt-4 text-base text-[#292555]/75 sm:text-lg font-[family-name:var(--font-body)]">
            Set up your assistant, deploy it, and start seeing real customer conversations quickly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {actions.map((action, index) => (
            <ActionCard
              key={index}
              icon={action.icon}
              title={action.title}
              description={action.description}
              visual={action.visual}
              index={index}
            />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/auth/register"
            className="landing-cta-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-md shadow-[#292555]/20 transition-colors font-[family-name:var(--font-heading)] [&>svg]:text-white"
          >
            Get Started Now
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
