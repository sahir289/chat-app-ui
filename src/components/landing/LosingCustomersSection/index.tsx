"use client";
import { cards, ProblemCardItem, SectionHeader } from "./LosingCustomers";

export default function LosingCustomersSection() {
  return (
    <section className="w-full bg-white py-12 sm:py-16 md:py-20">
      <div className="mx-auto w-full max-w-[85%]">
        <div className="mb-[20px] inline-flex h-[28px] items-center gap-[8px] rounded-full border border-[#BDBDBD] bg-white px-[12px]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#916AEB]" />
          <span className="font-poppins text-[12px] 2xl:text-[14px] font-medium leading-none text-[#4D4D4D]">
            Website
          </span>
        </div>
        <SectionHeader
          title={
            <>
              Your Website Is Losing
              <br className="hidden md:block" />
              Customers Every Day
            </>
          }
          description="You have many visitors daily but your website fails to attract them. The problems can be many, including"
        />

        {/* Bento: 1-col on mobile (0→1→2→3), 2-col from md with equal gaps */}
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
          <div className="contents md:flex md:min-w-0 md:w-full md:flex-col md:gap-4">
            <ProblemCardItem card={cards[0]} className="order-1" />
            <ProblemCardItem card={cards[2]} className="order-3 md:order-2" />
          </div>
          <div className="contents md:flex md:min-w-0 md:w-full md:flex-col md:gap-4">
            <ProblemCardItem card={cards[1]} className="order-2 md:order-1" />
            <ProblemCardItem card={cards[3]} className="order-4 md:order-2" />
          </div>
        </div>
      </div>
    </section>
  );
}
