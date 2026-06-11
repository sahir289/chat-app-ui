"use client";

import { isValidElement } from "react";
import type { LucideIcon } from "lucide-react";
import { UsecasesData } from "@/constants/data";

function UsecaseIcon({ icon }: { icon: (typeof UsecasesData)[number]["icon"] }) {
  if (isValidElement(icon)) {
    return icon;
  }

  const Icon = icon as unknown as LucideIcon;
  return <Icon strokeWidth={1.5} className="h-9 w-9 text-[#0066FF]" />;
}

export default function UsecasesSection() {
  return (
    <section
      id="full-flow"
      className="scroll-mt-[100px] bg-white py-16 text-[#26272b] md:py-20"
    >
      <div className="w-full max-w-[85%] mx-auto">
        {/* Badge */}
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-medium text-[#2b2c30]">
          <span className="h-2.5 w-2.5 rounded-full bg-linear-to-r from-[#FF8F86] to-[#FB70BA] text-[12px] 2xl:text-[14px]" />
          Usecases
        </div>

        {/* Heading */}
        <h2 className="font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
          Tailored for Every Business
        </h2>

        {/* Cards */}
        <div className="mt-14 overflow-hidden rounded-[22px] border border-neutral-200 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            {UsecasesData.map((item, index) => {
              return (
                <div
                  key={item.title}
                  className={`min-h-[230px] 2xl:min-h-[290px] px-5 py-6 md:px-7 lg:px-8 ${
                    index !== UsecasesData.length - 1
                      ? "border-b border-neutral-200 md:border-r lg:border-b-0"
                      : ""
                  } ${index === 1 ? "md:border-r-0 lg:border-r" : ""}`}
                >
                  <UsecaseIcon icon={item.icon} />

                  <div className="mt-16">
                    <h3 className="text-[18px] 2xl:text-[20px] font-semibold tracking-[-0.02em] text-[#25262a]">
                      {item.title}
                    </h3>

                    <p className="mt-3 max-w-[230px] text-[15px] 2xl:text-[16px] leading-[1.65] text-neutral-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
