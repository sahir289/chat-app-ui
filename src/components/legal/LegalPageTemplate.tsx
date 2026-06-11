import Link from "next/link";
import type { ReactNode } from "react";
import Navbar from "@/components/landing/HeroSection/Navbar";
import { Footer } from "@/components/landing/Footer";

type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

type LegalPageTemplateProps = {
  badge: string;
  title: string;
  summary: string;
  lastUpdated: string;
  sections: LegalSection[];
};

export function LegalPageTemplate({
  badge,
  title,
  summary,
  lastUpdated,
  sections,
}: LegalPageTemplateProps) {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <Navbar />

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute right-0 top-80 h-[420px] w-[420px] rounded-full bg-cyan-400/10 blur-3xl" />
      </div>

      <section className="relative mx-auto w-full max-w-[90%] pb-20 pt-32">
        <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-sm backdrop-blur-sm md:p-12">
          <p className="mb-4 inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
            {badge}
          </p>
          <h1 className="max-w-3xl text-3xl font-extrabold text-slate-900 md:text-5xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-600 md:text-lg">{summary}</p>
          <p className="mt-6 text-sm font-semibold text-slate-500">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="relative mx-auto grid w-full max-w-[90%] gap-6 pb-20 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="top-28 h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">On this page</h2>
          <ul className="space-y-2">
            {sections.map((section) => (
              <li key={section.id}>
                <Link
                  href={`#${section.id}`}
                  className="text-sm font-medium text-slate-600 transition-colors hover:text-[#1d4f9e]"
                >
                  {section.title}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-slate-200 pt-4">
            <Link href="/" className="text-sm font-semibold text-[#1d4f9e] hover:text-[#2d68c4]">
              Back to Home
            </Link>
          </div>
        </aside>

        <div className="space-y-5">
          {sections.map((section) => (
            <article
              id={section.id}
              key={section.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm scroll-mt-28 md:p-8"
            >
              <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-700">{section.content}</div>
            </article>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
