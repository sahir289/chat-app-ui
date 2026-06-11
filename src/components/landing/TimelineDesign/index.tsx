"use client";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { TimelineDesignData } from "@/constants/data";

export default function TimelineDesign() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progressValue, setProgressValue] = useState(0);
  const totalSteps = TimelineDesignData.length;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 70%", "end 35%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  const lineScaleY = useTransform(smoothProgress, [0, 1], [0, 1]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    setProgressValue(latest);
  });

  const isStepActive = (index: number) => {
    if (totalSteps <= 1) return progressValue > 0;
    const threshold = index / (totalSteps - 1);
    return progressValue >= threshold;
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="scroll-mt-[100px] bg-white py-16 text-[#080b12] md:py-20 lg:py-20"
    >
      <div className="mx-auto grid w-[85%] grid-cols-1 gap-12 md:grid-cols-2 lg:items-start">
        {/* Left Content */}
        <div className="pt-2">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-700">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FC75B4]" />
            How it works
          </div>

          <h1 className="max-w-xl font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
            Get Started
            <br />
            in 3 Simple Steps
          </h1>

          <p className="md:mt-7 mt-4 max-w-md font-montserrat font-normal text-[#71717B] text-[16px] 2xl:text-[18px] leading-[1.6] tracking-[-0.02em]">
            It will not take hours, complete just three simple steps and you are
            onboard.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative lg:pl-8">
          <div className="relative">
            {/* Full timeline line */}
            <div className="absolute left-[9px] top-[10px] h-[calc(100%-20px)] w-[3px] rounded-full bg-neutral-200" />

            {/* Active timeline line */}
            <motion.div
              className="absolute left-[9px] top-[10px] h-[calc(100%-20px)] w-[3px] origin-top rounded-full bg-[#FC75B4]"
              style={{ scaleY: lineScaleY }}
            />

            <div className="space-y-16">
              {TimelineDesignData.map((step, index) => (
                <div key={step.title} className="relative flex gap-9">
                  <div
                    className={`relative z-10 h-5 w-5 shrink-0 rounded-full transition-colors duration-300 ${
                      isStepActive(index) ? "bg-[#FC75B4]" : "bg-neutral-300"
                    }`}
                  />

                  <div className="-mt-1 max-w-xl">
                    <h3 className="text-lg xl:text-[24px] md:text-[18px] font-bold tracking-tight text-[#080b12]">
                      {step.title}
                    </h3>

                    <p className="mt-3 text-[14px] xl:text-[18px] md:text-[16px] leading-relaxed text-neutral-500">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
