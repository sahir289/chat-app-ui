"use client";
import { MitraAssistantFeatureData } from "@/constants/data";
import Image from "next/image";

export default function MitraAssistantSection() {
    return (
        <section className="w-full bg-white py-12 md:py-16 lg:py-[50px]">
            <div className="mx-auto w-full max-w-[85%]">
                <div className="grid w-full grid-cols-1 items-start gap-4 md:grid-cols-2 lg:gap-8">
                    {/* Left Content */}
                    <div className="w-full text-center md:text-left max-w-[650px] mx-auto">
                        <div className="mb-[20px] inline-flex h-[28px] items-center gap-[8px] rounded-full border border-[#BDBDBD] bg-white px-[12px]">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#FBB405]" />
                            <span className="font-poppins text-[12px] 2xl:text-[14px] font-medium leading-none text-[#4D4D4D]">
                                Assistant
                            </span>
                        </div>

                        <h2 className="font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424]">
                            Meet QueriesResolve, Your
                            <br />
                            AI Chat Assistant
                        </h2>

                        <div className="mt-10 flex w-full flex-col gap-[17px] md:mt-4 md:gap-4 lg:mt-[111px]">
                            {MitraAssistantFeatureData.map((feature, index) => (
                                <FeatureItem
                                    key={index}
                                    title={feature.title}
                                    description={feature.description}
                                    active={feature.active}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Right Content */}
                    <div className="w-full lg:pt-[88px] text-center md:text-left max-w-[650px] mx-auto">
                        <p className="mb-[34px] max-w-[90%] font-montserrat font-normal text-[#71717B] md:mt-6 text-[16px] 2xl:text-[18px] leading-[1.6] tracking-[-0.02em]">
                        Queries Resolve is an AI-powered Chatbot that turns your website into a smart, always-on assistant.
                        </p>

                        <div className="flex aspect-[650/546] w-full max-w-[650px] items-center justify-center overflow-hidden rounded-[30px] bg-[#F4F4F4] mx-auto">
                            <Image
                                src="/images/chatReview.avif"
                                alt="Mitra Assistant"
                                width={650}
                                height={546}
                                priority
                                className="w-full object-contain"
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function FeatureItem({
    title,
    description,
    active,
}: {
    title: string;
    description?: string;
    active?: boolean;
}) {
    if (active) {
        return (
            <div className="w-full rounded-[17px] border border-[#E4E4E4] bg-white px-[18px] py-[17px] md:px-4 md:py-4">
                <h3 className="font-poppins text-[17px] font-semibold leading-[24px] tracking-[0px] text-[#111111] xl:text-[20px] lg:text-[18px] md:text-[16px]">
                    {title}
                </h3>

                {description && (
                    <p className="mt-[7px] font-poppins text-[14px] font-normal leading-[22px] tracking-[0px] text-[#8B8B98] xl:text-[16px] lg:text-[14px]">
                        {description}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="px-[18px] py-[10px]">
            <h3 className="font-poppins text-[17px] font-semibold leading-[24px] tracking-[0px] text-[#5A5A5A] xl:text-[20px] lg:text-[18px] md:text-[16px]">
                {title}
            </h3>
        </div>
    );
}