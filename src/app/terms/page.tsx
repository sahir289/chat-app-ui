import type { Metadata } from "next";
import { LegalPageTemplate } from "@/components/legal/LegalPageTemplate";
import { termsSections } from "@/constants/data";

export const metadata: Metadata = {
  title: "Terms of Service for Mitra Varta Chatbot API",
  description: "These Terms of Service govern access to and use of the Mitra Varta Chatbot API.",
};

export default function TermsPage() {
  return (
    <LegalPageTemplate
      badge="Terms of Service"
      title="Terms of Service for Mitra Varta Chatbot API"
      summary='These Terms of Service ("Terms") govern your access to and use of the Mitra Varta Chatbot API ("Service"), provided by Mitra Varta ("we", "our", or "us").'
      lastUpdated="19/03/2026"
      sections={termsSections}
    />
  );
}
