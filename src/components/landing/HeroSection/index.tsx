"use client";

import { motion } from "framer-motion";
import HeroBadge from "./HeroBadge";
import CTAButtons from "./CTAButtons";
import HeroImages from "./HeroImages";
import StatsBar from "./StatsBar";

export default function HeroSection() {
    return (
        <main className="relative overflow-x-hidden bg-[radial-gradient(circle_at_center_78%,rgba(255,207,37,0.34),transparent_34%),linear-gradient(180deg,#fffdf8_0%,#fff9ed_43%,#fff1bf_100%)] pb-[74px] font-sans text-[#222222]">
            <section className="mx-auto flex max-w-[85%] flex-col items-center text-center">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
                >
                    <HeroBadge />
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: "easeOut", delay: 0.18 }}
                    className="mt-8 max-w-[1030px] text-2xl font-bold text-[#242424] md:text-[36px] lg:text-[50px] xl:text-[60px]"
                >
                    Turn Your Website Into a <br className="hidden sm:block" />
                    24/7 AI Sales &amp; Support Engine
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut", delay: 0.28 }}
                    className="mt-6 max-w-[880px] text-[16px] font-normal text-[#565656] md:text-[18px] lg:text-[20px]"
                >
                    Do you want to respond to your users 24/7? Do you want visitors to get
                    answers <br className="hidden md:block" />
                    to their question quickly? Queries Resolve is for you to engage your users
                    and capture leads.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut", delay: 0.36 }}
                >
                    <CTAButtons />
                </motion.div>

                <HeroImages />
            </section>
            <StatsBar />

        </main>
    );
}