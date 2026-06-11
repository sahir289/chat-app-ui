"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { FAQ_INITIAL_VISIBLE_COUNT, faqsSectionData } from "@/constants/data";

type FAQItemProps = {
  question: string;
  answer: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
};

function FAQItem({ question, answer, isOpen, onToggle }: FAQItemProps) {
  return (
    <div
      className={`overflow-hidden rounded-[20px] transition-colors duration-300 ease-out ${
        isOpen ? "bg-[#fff6df]" : "bg-white"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-6 px-6 py-5 text-left hover:bg-neutral-50/80"
      >
        <span className="text-[18px] font-medium leading-[1.45] tracking-[-0.015em] text-[#101114]">
          {question}
        </span>

        <span
          className={`mt-1 shrink-0 text-[#101114] transition-transform duration-300 ease-out ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        >
          {isOpen ? (
            <Minus strokeWidth={1.8} className="h-5 w-5" />
          ) : (
            <Plus strokeWidth={1.8} className="h-5 w-5" />
          )}
        </span>
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`px-6 pb-6 pt-1 text-[16px] leading-[1.65] text-neutral-500 transition-opacity duration-200 ease-out ${
              isOpen ? "opacity-100" : "opacity-0"
            }`}
          >
            {typeof answer === "string" ? (
              <p className="max-w-[720px] font-normal">{answer}</p>
            ) : (
              <div className="max-w-[720px] font-normal">{answer}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(FAQ_INITIAL_VISIBLE_COUNT);

  const visibleFaqs = faqsSectionData.slice(0, visibleCount);
  const hasMoreFaqs = visibleCount < faqsSectionData.length;
  const hasLessFaqs = visibleCount > FAQ_INITIAL_VISIBLE_COUNT;

  const handleShowMore = () => {
    setVisibleCount(faqsSectionData.length);
  };

  const handleShowLess = () => {
    setVisibleCount(FAQ_INITIAL_VISIBLE_COUNT);
    if (openIndex >= FAQ_INITIAL_VISIBLE_COUNT) {
      setOpenIndex(0);
    }
  };

  return (
    <section className="bg-white py-16 text-[#080b12] md:py-20">
      <div className="w-full max-w-[85%] mx-auto">
        {/* Header */}
        <div className="text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-medium text-[#2b2c30]">
            <span className="h-2 w-2 rounded-full bg-[#7962DD]" />
            FAQ
          </div>

          <h2 className="font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
            Your top questions, answered.
          </h2>
        </div>

        {/* FAQ List */}
        <div className="mt-12 ml-[12%] w-[76%] max-w-[76%] space-y-3">
          <AnimatePresence initial={false}>
            {visibleFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const isExtraItem = index >= FAQ_INITIAL_VISIBLE_COUNT;

              const item = (
                <FAQItem
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={isOpen}
                  onToggle={() => setOpenIndex(isOpen ? -1 : index)}
                />
              );

              if (isExtraItem) {
                return (
                  <motion.div
                    key={faq.question}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {item}
                  </motion.div>
                );
              }

              return <div key={faq.question}>{item}</div>;
            })}
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            {hasMoreFaqs ? (
              <motion.div
                key="more-faqs"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex justify-center pt-5"
              >
                <button
                  type="button"
                  onClick={handleShowMore}
                  className="rounded-[14px] bg-[#FFEAB6] px-8 py-3 text-[15px] font-medium tracking-[-0.01em] text-[#101114] transition-colors duration-200 hover:bg-[#ffd98f]"
                >
                  More FAQs
                </button>
              </motion.div>
            ) : hasLessFaqs ? (
              <motion.div
                key="less-faqs"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex justify-center pt-5"
              >
                <button
                  type="button"
                  onClick={handleShowLess}
                  className="rounded-[14px] bg-[#FFEAB6] px-8 py-3 text-[15px] font-medium tracking-[-0.01em] text-[#101114] transition-colors duration-200 hover:bg-[#ffd98f]"
                >
                  Less FAQs
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
