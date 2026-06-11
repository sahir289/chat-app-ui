"use client";

import { motion } from "framer-motion";
import TestimonialsHeader from "./TestimonialsHeader";
import TestimonialsCarousel from "./TestimonialsCarousel";

export default function TestimonialsSection() {
  return (
    <section
      className="overflow-hidden bg-white py-16 sm:py-20 lg:py-24"
      id="testimonials"
    >
      <div className="mx-auto max-w-[85%]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <TestimonialsHeader />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
        className="mt-10 sm:mt-12"
      >
        <TestimonialsCarousel />
      </motion.div>
    </section>
  );
}
