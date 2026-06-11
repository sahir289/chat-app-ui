"use client";

import { CompareBadge } from "./CompareBadge";
import { ComparisonTable } from "./ComparisonTable";

export default function WhyChooseQueriesResolve() {
  return (
    <section className="w-full bg-white py-12 md:py-16 lg:pb-20">
      <div className="mx-auto w-full max-w-[85%]">
        <div className="mb-4 flex justify-center">
          <CompareBadge />
        </div>

        <h2 className="mb-8 font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424] text-center">
          Why Choose QueriesResolve?
        </h2>

        <ComparisonTable />
      </div>
    </section>
  );
}
