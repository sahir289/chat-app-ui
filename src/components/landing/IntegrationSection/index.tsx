"use client";
import { IntegrationsData } from "@/constants/data";
import Image from "next/image";

export default function IntegrationSection() {
  return (
    <section className="bg-[#F7F7F7] py-16 text-[#080b12] md:py-20">
      <div className="w-full max-w-[85%] mx-auto">
        {/* Badge */}
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-medium text-[#2b2c30]">
          <span className="h-2 w-2 rounded-full bg-[#FF8F86]" />
          Integration
        </div>

        {/* Header */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_0.95fr] lg:items-start">
          <h2 className="max-w-[560px] font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
            Seamless Compatibility
            <br />
            With Your Website
          </h2>

          <p className="max-w-[560px] font-montserrat font-normal text-[#71717B] text-[16px] 2xl:text-[18px] leading-[1.6] tracking-[-0.02em] lg:pt-3">
            We have developed a versatile chatbot that can work with any website
            and app. Get onboard and access everywhere.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-9 grid grid-cols-1 justify-items-center gap-4 sm:gap-5 md:grid-cols-2 md:justify-items-stretch md:gap-6 lg:grid-cols-3 lg:gap-4 xl:gap-6">
          {IntegrationsData.map((item) => (
            <div
              key={item.title}
              className="flex aspect-[384/440] w-full max-w-[384px] flex-col overflow-hidden rounded-[20px] border border-[#E0E0E0] bg-white sm:rounded-[24px] lg:max-w-none lg:rounded-[26px] 2xl:max-w-[384px] 2xl:justify-self-center 2xl:rounded-[30px]"
            >
              <div className="flex flex-1 items-start justify-center pt-[12%] sm:pt-[14%] lg:pt-[18.4%]">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={221}
                    height={185}
                    sizes="(max-width: 768px) 85vw, (max-width: 1024px) 42vw, (max-width: 1536px) 28vw, 384px"
                    className="aspect-[221/185] h-auto w-[57.5%] max-w-[220.5px] object-contain object-center"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                ) : null}
              </div>

              <div className="px-4 pb-5 sm:px-5 sm:pb-6 lg:px-5 lg:pb-5 xl:px-6 xl:pb-6">
                <h3 className="text-base font-semibold leading-[1.28] tracking-[-0.02em] text-[#25262a] sm:text-[17px] lg:text-[18px] 2xl:text-[20px]">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
