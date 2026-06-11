"use client";
import { FeaturesData, secondaryFeaturesData } from "@/constants/data";
import Image from "next/image";

const wideFeature = {
  title: "Chatbot Flows",
  description: "Design automated conversation journeys for better engagement",
};

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-[100px] bg-white py-10 text-[#26272b] md:py-16"
    >
      <div className="mx-auto w-full max-w-[85%]">
        {/* Badge */}
        <div className="text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-medium text-[#2b2c30]">
            <span className="h-2.5 w-2.5 rounded-full bg-linear-to-r from-[#7962DD] to-[#A271F2] text-[12px] 2xl:text-[14px]" />
            Features
          </div>

          {/* Heading */}
          <h2 className="max-w-[680px] mx-auto font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424] text-center">
            Built-In Features You Need to <br />
            Automate Conversations
          </h2>
        </div>

        {/* Top Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {FeaturesData.map((feature) => (
            <div
              key={feature.title}
              className="overflow-hidden rounded-[24px] border border-neutral-200 bg-white"
            >
              <div className="h-[220px] md:h-[260px] xl:h-[272px] w-full">
                {feature.image ? (
                  <Image
                    src={feature.image}
                    alt={feature.title}
                    width={586}
                    height={272}
                    className="h-full w-full object-cover"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                ) : null}
              </div>

              <div className="px-4 py-4 lg:px-6">
                <h3 className="text-xl font-medium text-[#25262a] md:text-[18px] xl:text-[24px]">
                  {feature.title}
                </h3>

                <p className="mt-3 max-w-[450px] text-[14px] text-neutral-600 md:text-[16px] xl:text-[18px]">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Three Small Cards */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {secondaryFeaturesData.map((feature) => (
            <div
              key={feature.title}
              className="overflow-hidden rounded-[24px] border border-neutral-200 bg-white"
            >
              <div className="h-[190px] md:h-[220px] xl:h-[300px]">
                {feature.image ? (
                  <Image
                    src={feature.image}
                    alt={feature.title}
                    width={380}
                    height={250}
                    className="h-full w-full object-cover"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                  />
                ) : null}
              </div>

              <div className="px-5 pb-6 lg:px-6">
                <h3 className="text-xl font-medium text-[#25262a] md:text-[18px] xl:text-[24px]">
                  {feature.title}
                </h3>

                <p className="mt-3 max-w-[360px] text-[14px] leading-relaxed text-neutral-600 md:text-[16px] xl:text-[18px]">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Wide Bottom Card - No Image */}
        <div className="mt-6 rounded-[24px] border border-neutral-200 bg-white px-5 py-4 lg:px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="max-w-[350px]">
            <h3 className="text-xl font-medium text-[#25262a] md:text-[18px] xl:text-[24px]">
              {wideFeature.title}
            </h3>

            <p className="mt-3 text-[14px] leading-relaxed text-neutral-600 md:text-[16px] xl:text-[18px]">
              {wideFeature.description}
            </p>
          </div>

          <div className="w-full max-w-[636px] aspect-[636/164]">
            <Image
              src="/images/chatbotFlows.avif"
              alt={wideFeature.title}
              width={636}
              height={164}
              className="h-full w-full object-cover"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
