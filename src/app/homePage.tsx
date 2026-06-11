"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/utils/authClient";
import Navbar from "@/components/landing/HeroSection/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import CTASection from "@/components/landing/CTASection";
import TestimonialsSection from "@/components/landing/Testimonials";
import LosingCustomersSection from "@/components/landing/LosingCustomersSection";
import MitraAssistantSection from "@/components/landing/MitraAssistantSection";
import TimelineDesign from "@/components/landing/TimelineDesign";
import FeaturesSection from "@/components/landing/FeaturesSection";
import UsecasesSection from "@/components/landing/UsecasesSection";
import WhyChooseQueriesResolve from "@/components/landing/WhyChooseQueriesResolve";
import IntegrationSection from "@/components/landing/IntegrationSection";
import PricingSection from "@/components/landing/PricingSection";
import FAQSection from "@/components/landing/FAQSection";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
    }
  }, [router]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 w-full">
        <div className="flex w-full justify-center">
          <Navbar />
        </div>
      </div>
      <main className="app-hero-bg relative min-h-screen overflow-x-hidden pt-[80px] sm:pt-[70px] lg:pt-[90px] text-[#292555]">
        <HeroSection />
        <LosingCustomersSection />
        <MitraAssistantSection />
        <TimelineDesign />
        <FeaturesSection />
        <UsecasesSection />
        <WhyChooseQueriesResolve />
        <TestimonialsSection />
        <IntegrationSection />
        <PricingSection />
        <FAQSection />
        <div className="bg-black">
          <CTASection />
          <Footer variant="landing" />
        </div>
      </main>
    </>
  );
}
