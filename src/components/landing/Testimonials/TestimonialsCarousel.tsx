"use client";

import { motion } from "framer-motion";
import TestimonialCard from "./TestimonialCard";
import { testimonials } from "@/constants/data";

const duplicatedTestimonials = [...testimonials, ...testimonials];

export default function TestimonialsCarousel() {
  return (
    <div className="relative overflow-hidden">
      {/* optional fade edges */}
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-12 bg-gradient-to-r from-[#f8f8f8] to-transparent sm:w-20 lg:w-28" />
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-12 bg-gradient-to-l from-[#f8f8f8] to-transparent sm:w-20 lg:w-28" />

      <motion.div
        className="flex w-max gap-4 sm:gap-5 lg:gap-6"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {duplicatedTestimonials.map((item, index) => (
          <TestimonialCard
            key={`${item.id}-${index}`}
            name={item.name}
            username={item.username}
            review={item.review}
            avatar={item.avatar}
          />
        ))}
      </motion.div>
    </div>
  );
}