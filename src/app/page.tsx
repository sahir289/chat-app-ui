import { Metadata } from "next";
import HomePage from "./homePage";

export const metadata: Metadata = {
  title: "Queries Resolve | AI Assistant for Your Website",
  description:
    "Queries Resolve helps businesses engage visitors, answer questions, and improve support with an AI assistant for websites.",
  keywords: [
    "Queries Resolve",
    "AI chatbot",
    "website assistant",
    "customer support automation",
    "conversational AI",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Queries Resolve | AI Assistant for Your Website",
    description:
      "Deploy Queries Resolve to chat with website visitors, automate support, and improve user engagement.",
    url: "/",
    type: "website",
    images: [
      {
        url: "/ogImage.jpg",
        width: 1200,
        height: 630,
        alt: "Queries Resolve login screen preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Queries Resolve | AI Assistant for Your Website",
    description:
      "Use Queries Resolve to power AI chat experiences for your website visitors.",
    images: ["/ogImage.jpg"],
  },
};

export default function Page() {
  return (
    <>
      <HomePage />
    </>
  );
}
