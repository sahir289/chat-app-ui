import { Metadata } from "next";
import HomePage from "./homePage";

export const metadata: Metadata = {
  title: "Mitra Varta | AI Assistant for Your Website",
  description:
    "Mitra Varta helps businesses engage visitors, answer questions, and improve support with an AI assistant for websites.",
  keywords: [
    "Mitra Varta",
    "AI chatbot",
    "website assistant",
    "customer support automation",
    "conversational AI",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Mitra Varta | AI Assistant for Your Website",
    description:
      "Deploy Mitra Varta to chat with website visitors, automate support, and improve user engagement.",
    url: "/",
    type: "website",
    images: [
      {
        url: "/ogImage.jpg",
        width: 1200,
        height: 630,
        alt: "Mitra Varta login screen preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mitra Varta | AI Assistant for Your Website",
    description:
      "Use Mitra Varta to power AI chat experiences for your website visitors.",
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
