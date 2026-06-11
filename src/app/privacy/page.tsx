import type { Metadata } from "next";
import { LegalPageTemplate } from "@/components/legal/LegalPageTemplate";
import { privacySections } from "@/constants/data";

export const metadata: Metadata = {
  title: "Privacy Policy for Mitra Varta Chatbot API",
  description: "This Privacy Policy explains how we collect, use, store, and protect information when our chatbot is integrated into your website.",
};

export default function PrivacyPage() {
  return (
    <LegalPageTemplate
      badge="Privacy Policy"
      title="Privacy Policy for Queries Resolve Chatbot API"
      summary='Queries Resolve ("we", "our", or "us") provides an AI-powered chatbot API that enables website owners to enhance user engagement and automate customer interactions.'
      lastUpdated="19/03/2026"
      sections={privacySections}
    />
  );
}
