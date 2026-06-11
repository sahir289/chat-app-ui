import type { Metadata } from "next";
import { LegalPageTemplate } from "@/components/legal/LegalPageTemplate";
import { termsSections } from "@/constants/data";

export const metadata: Metadata = {
  title: "Terms of Service for Queries Resolve Chatbot API",
  description: "These Terms of Service govern access to and use of the Queries Resolve Chatbot API.",
};

export default function TermsPage() {
  return (
    <LegalPageTemplate
      badge="Terms of Service"
      title="Terms of Service for Queries Resolve Chatbot API"
      summary='These Terms of Service ("Terms") govern your access to and use of the Queries Resolve Chatbot API ("Service"), provided by Queries Resolve ("we", "our", or "us").'
      lastUpdated="19/03/2026"
      sections={termsSections}
    />
  );
}
