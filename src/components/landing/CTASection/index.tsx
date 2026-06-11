"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export default function CTASection() {
  return (
    <section className="w-full overflow-hidden rounded-b-[56px] bg-white py-12 sm:rounded-b-[72px] sm:py-16 lg:rounded-b-[80px] lg:py-24">
      <motion.div
        initial={{ opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="relative mx-auto flex min-h-0 max-w-[85%] flex-col overflow-visible rounded-[40px] border-0 border-solid border-[#FFE087] bg-[linear-gradient(270deg,#FFC945_0%,#FFEAB6_100%)] sm:min-h-[380px] md:min-h-[400px] lg:min-h-[450px] lg:flex-row xl:min-h-[541px]"
      >
        {/* Left Content */}
        <div className="relative z-20 flex w-full flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:w-[52%] lg:px-[38px] lg:py-14">
          <motion.h2
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
            className="max-w-[520px] font-montserrat text-2xl md:text-[36px] xl:text-[48px] font-semibold leading-[1.05] text-[#242424] leading-tight tracking-[-0.02em]"
          >
            Start Automating
            <br />
            Conversations Today
            <br />
            with Queries Resolve
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.2, ease: "easeOut" }}
            className="mt-[22px] max-w-[480px] text-[15px] font-normal text-[#2c2c2c] sm:text-[17px] lg:text-[18px] xl:text-[20px]"
          >
            Join the businesses leveraging Queries Resolve to engage visitors,
            capture leads, and accelerate growth.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.28, ease: "easeOut" }}
            className="mt-[31px] flex flex-wrap items-center gap-[13px]"
          >
            <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href="#get-started"
              className="hero-cta-solid inline-flex h-[39px] items-center justify-center rounded-[10px] px-[18px] text-[14px] font-medium tracking-[-0.01em] transition"
            >
              Get Started Free
            </motion.a>

            {/* <motion.a
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              href="/auth/login"
              className="hero-cta-outline inline-flex h-[39px] items-center justify-center rounded-[10px] px-[18px] text-[14px] font-medium tracking-[-0.01em] transition"
            >
              Book a Demo
            </motion.a> */}
          </motion.div>
        </div>

        {/* Desktop Right Visual */}
        <motion.div
          initial={{ opacity: 0, x: 34 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, delay: 0.18, ease: "easeOut" }}
          className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-[52%] overflow-visible lg:block"
        >
          {/* Background image */}
          <div className="absolute bottom-0 right-[75px] z-0 h-[350px] w-[400px] xl:h-[500px] xl:w-[550px] object-cover object-bottom">
            <Image
              src="/images/cta-mask-group.avif"
              alt="CTA Section Background"
              fill
              priority
              aria-hidden="true"
              className="object-contain object-bottom"
            />
          </div>

          {/* Person image */}
          <motion.div className="absolute bottom-0 -right-[100px] z-20 h-[500px] xl:h-[600px] w-[750px] xl:w-[900px] object-cover object-bottom">
            <Image
              src="/images/CTASection.avif"
              alt="Smiling person holding phone"
              fill
              priority
              className="object-contain object-bottom"
            />
          </motion.div>
        </motion.div>

        {/* Mobile / Tablet Visual */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
          className="relative z-10 flex w-full items-end justify-center overflow-visible px-4 sm:px-6 sm:pb-6 md:px-0 md:pb-0 lg:hidden"
        >
          {/* Background image */}
          <div className="absolute bottom-0 left-1/2 z-0 aspect-[340/230] w-[78%] max-w-[300px] -translate-x-1/2 sm:max-w-[320px] md:bottom-0 md:max-w-[490px]">
            <Image
              src="/images/cta-mask-group.avif"
              alt="CTA Section Background"
              fill
              priority
              aria-hidden="true"
              sizes="(max-width: 768px) 78vw, 390px"
              className="object-contain object-bottom"
            />
          </div>

          {/* Person image */}
          <motion.div className="relative z-20 aspect-[7/8] w-full max-w-[240px] sm:max-w-[280px] md:max-w-[360px]">
            <Image
              src="/images/CTASection.avif"
              alt="Smiling person holding phone"
              fill
              priority
              sizes="(max-width: 640px) 240px, (max-width: 1024px) 360px, 0px"
              className="object-contain object-bottom"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
