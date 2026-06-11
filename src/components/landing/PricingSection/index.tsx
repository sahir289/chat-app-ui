"use client";
import { plansSectionData } from "@/constants/data";
import { Check } from "lucide-react";

export default function PricingSection() {
  return (
    <section
      id="pricing"
      className="scroll-mt-[100px] bg-white py-16 text-[#080b12] md:py-20"
    >
      <div className="w-full max-w-[85%] mx-auto">
        {/* Badge */}
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-medium text-[#2b2c30]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FBB405] text-[12px] 2xl:text-[14px]" />
          Pricing
        </div>

        {/* Header */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <h2 className="max-w-[620px] font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
            Clear, Straightforward Pricing for Businesses of All Types
          </h2>

          <div className="max-w-[560px] lg:pt-1">
            <p className="font-montserrat font-normal text-[#71717B] text-[16px] 2xl:text-[18px] leading-[1.6] tracking-[-0.02em]">
              Start for free and upgrade as you expand. You get an AI feature
              when you upgrade to pro. 
            </p>

            {/* <button className="mt-4 rounded-[10px] bg-[#ffc86f] px-4 py-2.5 text-sm font-medium text-[#151515] transition hover:bg-[#f7bb5c]">
              View Pricing
            </button> */}
          </div>
        </div>

        {/* Cards */}
        <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-2">
          {plansSectionData.map((plan) => {
            const Icon = plan.icon;
            const isPro = plan.title === "Pro Plan";

            return (
              <div
                key={plan.title}
                className={
                  isPro
                    ? "rounded-[22px] border-2 border-transparent px-5 py-8 md:px-6 lg:px-7 [background:linear-gradient(#ffffff,#ffffff)_padding-box,linear-gradient(118.03deg,#F48749_0%,#E46BEF_100%)_border-box]"
                    : "rounded-[22px] border border-[#E0E0E0] bg-white px-5 py-8 md:px-6 lg:px-7"
                }
              >
                <Icon strokeWidth={1.6} className="h-10 w-10 text-[#141B34]" />

                <div className="mt-7">
                  <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-[#25262a]">
                    {plan.title}
                  </h3>

                  <p className="mt-3 text-[15px] leading-relaxed text-neutral-500">
                    {plan.description}
                  </p>
                </div>

                <ul className="mt-12 space-y-4">
                  {plan.features.map((feature, index) => (
                    <li
                      key={`${plan.title}-${index}`}
                      className="flex items-center gap-3 text-[15px] text-[#3f4044]"
                    >
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#25262a]">
                        <Check strokeWidth={2} className="h-3 w-3" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
