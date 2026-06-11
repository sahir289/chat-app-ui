import { Testimonial } from "@/components/landing/Testimonials/types";
import { ComparisonFeature } from "@/components/landing/WhyChooseQueriesResolve/types";
import { Star, Triangle } from "lucide-react";
import Link from "next/link";
import {
  AgenciesIcon,
  SassBusiness,
  ShoppingBag,
  StartupsIcon,
} from "./svgIcons";

export const StepDetailData = [
  {
    number: 1,
    title: "Sign Up Free",
    description:
      "Enter your name, email, and company details in under 30 seconds.",
    whatYouSee:
      "A short signup form with four fields and a clear Create Account button.",
    microcopy: "Already have an account? Sign in from the same screen.",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    ),
    visualColor: "from-[#2D68C4] to-[#4A93EB]",
  },
  {
    number: 2,
    title: "Verify Your Email",
    description:
      "Use the verification link we send to confirm ownership and activate your account.",
    whatYouSee:
      "A success message confirming the email was sent, with instructions if it lands in spam.",
    microcopy:
      "Verification helps protect your workspace from unauthorized access.",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
    visualColor: "from-emerald-500 to-emerald-600",
  },
  {
    number: 3,
    title: "Set Password and Security",
    description:
      "Create a strong password and optionally enable two-factor authentication.",
    whatYouSee:
      "Password setup with strength feedback, plus an optional two-factor setup prompt.",
    microcopy:
      "Passwords are encrypted, and two-factor authentication adds an extra verification layer.",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
        />
      </svg>
    ),
    visualColor: "from-cyan-500 to-sky-600",
  },
  {
    number: 4,
    title: "Open Your Dashboard",
    description:
      "Upload your first file, start onboarding, or explore the dashboard right away.",
    whatYouSee:
      "A welcome panel with quick actions for uploading docs, taking a tour, or exploring manually.",
    microcopy:
      "You can skip steps and come back later from your dashboard settings.",
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
    visualColor: "from-[#2D68C4] to-[#4A93EB]",
  },
];

export const SecurityFeatureData = [
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    ),
    title: "Account Protection",
    description:
      "Rate limits and account safeguards reduce brute-force login attempts.",
    microcopy: "Suspicious activity triggers additional checks automatically.",
  },
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
    title: "Email Verification",
    description:
      "Email ownership checks prevent unauthorized signups and account misuse.",
    microcopy: "Quick validation at signup increases account integrity.",
  },
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
    title: "Two-Factor Authentication",
    description:
      "Add a second authentication step to reduce account takeover risk.",
    microcopy: "Recommended for admin and high-access roles.",
  },
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
        />
      </svg>
    ),
    title: "Encrypted Data",
    description:
      "Conversation and knowledge data is encrypted in transit and at rest.",
    microcopy: "Security controls are designed for production workloads.",
  },
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
        />
      </svg>
    ),
    title: "Automatic Backups",
    description:
      "Regular backups help preserve critical support data and settings.",
    microcopy: "Recovery workflows are designed for minimal downtime.",
  },
];

export const TestimonialData = [
  {
    quote:
      "Our support team now handles far more customer inquiries without increasing headcount.",
    author: "Sarah Johnson",
    role: "Support Manager",
    company: "TechCorp",
    avatar: "SJ",
  },
  {
    quote:
      "We set up the knowledge base quickly, and the assistant started producing useful answers immediately.",
    author: "Michael Chen",
    role: "Founder",
    company: "StartupAI",
    avatar: "MC",
  },
  {
    quote:
      "Customer satisfaction improved significantly after rollout. The dashboard helps us optimize every week.",
    author: "Emma Davis",
    role: "Operations Lead",
    company: "CloudScale",
    avatar: "ED",
  },
];

export const TargetCardData = [
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
        />
      </svg>
    ),
    title: "Small Businesses",
    description:
      "Answer customer questions around the clock without expanding your team.",
    perfectFor: "Local businesses, online stores, service teams",
  },
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
        />
      </svg>
    ),
    title: "Growing Companies",
    description:
      "Scale support as volume grows while keeping response quality high.",
    perfectFor: "SaaS teams, ecommerce brands, agencies",
  },
  {
    icon: (
      <svg
        className="w-8 h-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
        />
      </svg>
    ),
    title: "Enterprise Teams",
    description:
      "Coordinate multiple teams and properties with stronger control and visibility.",
    perfectFor: "Large organizations, multi-location operations",
  },
];

export const privacySections = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: (
      <>
        <p>
          Queries Resolve ("we", "our", or "us") provides an AI-powered chatbot API
          that enables website owners to enhance user engagement and automate
          customer interactions. This Privacy Policy explains how we collect,
          use, store, and protect information when our chatbot is integrated
          into your website.
        </p>
        <p>
          By using the Queries Resolve Chatbot API, you agree to the terms outlined
          in this Privacy Policy.
        </p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    content: (
      <>
        <p>a. Information Provided by Users</p>
        <p>When end-users interact with the chatbot, we may collect:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Text inputs, queries, and messages</li>
          <li>
            Contact details (if voluntarily provided, such as name, email, phone
            number)
          </li>
          <li>Any other information shared during conversations</li>
        </ul>
        <p>b. Automatically Collected Information</p>
        <p>We may automatically collect:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>IP address</li>
          <li>Browser type and device information</li>
          <li>Session data and interaction logs</li>
          <li>Usage patterns and engagement metrics</li>
        </ul>
        <p>c. Client (Website Owner) Data</p>
        <p>When businesses integrate our API, we may collect:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Account details (name, email, company information)</li>
          <li>API usage data</li>
          <li>Configuration and customization settings</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "3. How We Use Information",
    content: (
      <>
        <p>We use collected data for the following purposes:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>To provide and operate the chatbot service</li>
          <li>To improve AI responses and system performance</li>
          <li>To analyze usage trends and optimize user experience</li>
          <li>To provide customer support</li>
          <li>To ensure security and prevent misuse</li>
        </ul>
        <p>We do not sell personal data to third parties.</p>
      </>
    ),
  },
  {
    id: "data-processing-ai-training",
    title: "4. Data Processing & AI Training",
    content: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Conversations may be processed by AI models to generate accurate and
            relevant responses.
          </li>
          <li>
            We may use anonymized and aggregated data to improve our AI systems.
          </li>
          <li>
            Sensitive personal data should not be shared through the chatbot
            unless necessary.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "data-sharing",
    title: "5. Data Sharing",
    content: (
      <>
        <p>We may share data only in the following cases:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            With trusted service providers who help operate our platform (under
            strict confidentiality agreements)
          </li>
          <li>When required by law or legal processes</li>
          <li>To protect our rights, users, or system security</li>
        </ul>
      </>
    ),
  },
  {
    id: "data-retention",
    title: "6. Data Retention",
    content: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            We retain data only as long as necessary to provide services and
            fulfill legal obligations.
          </li>
          <li>
            Clients may request deletion of stored data subject to system
            limitations and compliance requirements.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "data-security",
    title: "7. Data Security",
    content: (
      <>
        <p>We implement industry-standard security measures, including:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Encryption of data in transit</li>
          <li>Secure storage practices</li>
          <li>Access control and monitoring</li>
        </ul>
        <p>
          However, no system is 100% secure, and users should exercise caution
          when sharing sensitive information.
        </p>
      </>
    ),
  },
  {
    id: "website-owner-responsibilities",
    title: "8. Responsibilities of Website Owners",
    content: (
      <>
        <p>Website owners integrating Queries Resolve are responsible for:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Informing their users about chatbot usage</li>
          <li>Obtaining necessary user consent where required</li>
          <li>
            Ensuring compliance with applicable data protection laws (such as
            GDPR or local regulations)
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "user-rights",
    title: "9. User Rights",
    content: (
      <>
        <p>Depending on applicable laws, users may have rights to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Access their data</li>
          <li>Request correction or deletion</li>
          <li>Withdraw consent</li>
        </ul>
        <p>
          Requests can be directed to the website owner or to us at the contact
          details below.
        </p>
      </>
    ),
  },
  {
    id: "third-party-services",
    title: "10. Third-Party Services",
    content: (
      <p>
        Our chatbot may integrate with third-party tools or services. We are not
        responsible for the privacy practices of those third parties.
      </p>
    ),
  },
  {
    id: "updates-to-this-policy",
    title: "11. Updates to This Policy",
    content: (
      <p>
        We may update this Privacy Policy from time to time. Changes will be
        posted on this page with an updated revision date.
      </p>
    ),
  },
  {
    id: "contact-information",
    title: "12. Contact Information",
    content: (
      <>
        <p>
          For any questions or concerns regarding this Privacy Policy, please
          contact:
        </p>
        <p>
          <strong>Email:</strong>{" "}
          <Link
            href="mailto:info@serviots.com"
            className="text-[#1d4f9e] hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            info@serviots.com
          </Link>
        </p>
        <p>
          <strong>Company:</strong> Serviots Technology Pvt. Ltd.
        </p>
        <p>
          <strong>Address:</strong> 905, Dwarkesh Business Hub, Motera,
          Ahmedabad, Gujarat, 380005
        </p>
      </>
    ),
  },
];

export const termsSections = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: (
      <>
        <p>
          These Terms of Service ("Terms") govern your access to and use of the
          Queries Resolve Chatbot API ("Service"), provided by Queries Resolve ("we",
          "our", or "us").
        </p>
        <p>
          By accessing or using our Service, you ("Client", "User", or "you")
          agree to be bound by these Terms. If you do not agree, you must not
          use the Service.
        </p>
      </>
    ),
  },
  {
    id: "description-of-service",
    title: "2. Description of Service",
    content: (
      <>
        <p>
          Queries Resolve provides an AI-powered chatbot API that allows website
          owners to:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Integrate intelligent chat functionality into their websites</li>
          <li>Automate user interactions and customer support</li>
          <li>Enhance engagement through AI-driven conversations</li>
        </ul>
        <p>
          We reserve the right to modify, enhance, or discontinue features at
          any time.
        </p>
      </>
    ),
  },
  {
    id: "account-registration-responsibilities",
    title: "3. Account Registration & Responsibilities",
    content: (
      <>
        <p>To use the Service, you may be required to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Create an account</li>
          <li>Provide accurate and complete information</li>
          <li>Maintain confidentiality of your API keys and credentials</li>
        </ul>
        <p>You are responsible for:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>All activities under your account</li>
          <li>Ensuring your integration complies with applicable laws</li>
          <li>Preventing unauthorized use of your API</li>
        </ul>
      </>
    ),
  },
  {
    id: "acceptable-use-policy",
    title: "4. Acceptable Use Policy",
    content: (
      <>
        <p>You agree not to use the Service for:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Illegal, harmful, or fraudulent activities</li>
          <li>Transmitting abusive, defamatory, or offensive content</li>
          <li>Collecting or processing sensitive personal data unlawfully</li>
          <li>Spamming or misleading users</li>
          <li>Reverse engineering or attempting to extract source code</li>
        </ul>
        <p>
          We reserve the right to suspend or terminate access for violations.
        </p>
      </>
    ),
  },
  {
    id: "ai-limitations-disclaimer",
    title: "5. AI Limitations Disclaimer",
    content: (
      <>
        <p>The chatbot is powered by artificial intelligence and:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>May generate inaccurate or incomplete responses</li>
          <li>
            Should not be solely relied upon for legal, medical, or financial
            decisions
          </li>
          <li>Requires human oversight where necessary</li>
        </ul>
        <p>
          You are responsible for reviewing and validating chatbot outputs where
          critical.
        </p>
      </>
    ),
  },
  {
    id: "data-privacy",
    title: "6. Data & Privacy",
    content: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li>Use of the Service is also governed by our Privacy Policy</li>
          <li>You retain ownership of your data</li>
          <li>
            You grant us a limited license to process data to provide the
            Service
          </li>
          <li>You must obtain necessary user consent for data collection</li>
        </ul>
      </>
    ),
  },
  {
    id: "fees-payment",
    title: "7. Fees & Payment (If Applicable)",
    content: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li>Certain features may be offered under paid plans</li>
          <li>
            Fees, billing cycles, and payment terms will be defined separately
          </li>
          <li>Failure to pay may result in suspension or termination</li>
        </ul>
        <p>All fees are non-refundable unless otherwise stated.</p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "8. Intellectual Property",
    content: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            All rights, title, and interest in the Service remain with Mitra
            Varta
          </li>
          <li>
            You are granted a limited, non-exclusive, non-transferable license
            to use the API
          </li>
          <li>
            You may not copy, modify, or resell the Service without permission
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "third-party-integrations",
    title: "9. Third-Party Integrations",
    content: (
      <>
        <p>
          The Service may integrate with third-party tools. We are not
          responsible for:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Their availability</li>
          <li>Their data practices</li>
          <li>Any issues arising from their use</li>
        </ul>
      </>
    ),
  },
  {
    id: "service-availability",
    title: "10. Service Availability",
    content: (
      <>
        <p>
          We strive for high availability but do not guarantee uninterrupted
          service.
        </p>
        <p>We are not liable for:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Downtime</li>
          <li>Delays</li>
          <li>Data loss due to system failures</li>
        </ul>
      </>
    ),
  },
  {
    id: "termination",
    title: "11. Termination",
    content: (
      <>
        <p>We may suspend or terminate your access:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>If you violate these Terms</li>
          <li>If required by law</li>
          <li>If your usage poses a risk to our platform</li>
        </ul>
        <p>You may stop using the Service at any time.</p>
      </>
    ),
  },
  {
    id: "limitation-of-liability",
    title: "12. Limitation of Liability",
    content: (
      <>
        <p>To the maximum extent permitted by law:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            We are not liable for indirect, incidental, or consequential damages
          </li>
          <li>
            Our total liability shall not exceed the amount paid by you (if any)
            in the last 3 months
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "indemnification",
    title: "13. Indemnification",
    content: (
      <>
        <p>
          You agree to indemnify and hold Queries Resolve harmless from any claims,
          damages, or losses arising from:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Your use of the Service</li>
          <li>Your violation of these Terms</li>
          <li>Your users' interactions with the chatbot</li>
        </ul>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "14. Governing Law",
    content: (
      <>
        <p>
          These Terms shall be governed by and interpreted under the laws of
          India.
        </p>
        <p>
          Any disputes shall be subject to the jurisdiction of courts in
          Gujarat, India.
        </p>
      </>
    ),
  },
  {
    id: "changes-to-terms",
    title: "15. Changes to Terms",
    content: (
      <p>
        We may update these Terms at any time. Continued use of the Service
        after updates constitutes acceptance of the revised Terms.
      </p>
    ),
  },
  {
    id: "contact-information",
    title: "16. Contact Information",
    content: (
      <>
        <p>For any questions regarding these Terms, contact:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Email:</strong>{" "}
            <Link
              href="mailto:info@serviots.com"
              className="text-[#1d4f9e] hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              info@serviots.com
            </Link>
          </li>
          <li>
            <strong>Company:</strong> Serviots Technology Pvt. Ltd.
          </li>
          <li>
            <strong>Address:</strong> 905, Dwarkesh Business Hub, Motera,
            Ahmedabad, Gujarat, 380005
          </li>
        </ul>
      </>
    ),
  },
];

export type FooterLinkItem = { label: string; href: string };

export type FooterNavColumn = {
  title: string;
  links: readonly FooterLinkItem[];
};

export const footerNavColumns: readonly FooterNavColumn[] = [
  {
    title: "Quick Link",
    links: [
      { label: "Home", href: "/" },
      { label: "Features", href: "/#features" },
      { label: "How it work", href: "/#how-it-works" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Login", href: "/auth/login" },
      { label: "Register", href: "/auth/register" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

export const footerBrand = {
  tagline: "",
  description:
    "Transform customer support with an AI assistant trained on your own documentation.",
  copyright: <>© 2026 Queries Resolve </>,
};

/** @deprecated Use footerNavColumns */
export const footerLinks = {
  Product: footerNavColumns[0].links,
  Account: footerNavColumns[1].links,
} as const;

export const footerSocialLinks = [
  {
    label: "Facebook",
    href: "#facebook",
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.6-4.7 1.3 0 2.7.2 2.7.2V8h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#instagram",
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.3 2.3.5.6.2 1 .5 1.5 1s.8.9 1 1.5c.2.4.4 1.1.5 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.9-.5 2.3-.2.6-.5 1-1 1.5s-.9.8-1.5 1c-.4.2-1.1.4-2.3.5-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.3-2.3-.5-.6-.2-1-.5-1.5-1s-.8-.9-1-1.5c-.2-.4-.4-1.1-.5-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.9.5-2.3.2-.6.5-1 1-1.5s.9-.8 1.5-1c.4-.2 1.1-.4 2.3-.5 1.3-.1 1.7-.1 4.9-.1zm0 2.2c-3.1 0-3.5 0-4.8.1-1 .1-1.6.2-2 .4-.5.2-.8.3-1.1.6-.3.3-.5.6-.6 1.1-.2.4-.3 1-.4 2-.1 1.3-.1 1.7-.1 4.8s0 3.5.1 4.8c.1 1 .2 1.6.4 2 .2.5.3.8.6 1.1.3.3.6.5 1.1.6.4.2 1 .3 2 .4 1.3.1 1.7.1 4.8.1s3.5 0 4.8-.1c1-.1 1.6-.2 2-.4.5-.2.8-.3 1.1-.6.3-.3.5-.6.6-1.1.2-.4.3-1 .4-2 .1-1.3.1-1.7.1-4.8s0-3.5-.1-4.8c-.1-1-.2-1.6-.4-2-.2-.5-.3-.8-.6-1.1-.3-.3-.6-.5-1.1-.6-.4-.2-1-.3-2-.4-1.3-.1-1.7-.1-4.8-.1zm0 3.7a5 5 0 1 1 0 9.9 5 5 0 0 1 0-9.9zm0 7.7a2.8 2.8 0 1 0 0-5.5 2.8 2.8 0 0 0 0 5.5zm6.3-8.7a1.2 1.2 0 1 1 0 2.3 1.2 1.2 0 0 1 0-2.3z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "X",
    href: "#x",
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M18.9 2h3.7l-8.1 9.2L24 22h-7.5l-5.9-6.8L4.7 22H1l8.7-9.9L0 2h7.7l5.3 6.1L18.9 2zm-1.3 17.8h2.1L6.5 4.1H4.2l13.4 15.7z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "#linkedin",
    svg: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4.98 3.5C4.98 4.88 3.86 6 2.48 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM0 8h5v14H0V8zm7 0h5v2.1c.7-1.2 2.6-2.5 5.4-2.5 5.8 0 6.6 3.8 6.6 8.7V22h-5v-6.6c0-1.6 0-3.8-2.4-3.8-2.4 0-2.8 1.9-2.8 3.6V22H7V8z"
          fill="currentColor"
        />
      </svg>
    ),
  },
] as const;

export const socialLinks = [
  {
    label: "YouTube",
    href: "#youtube",
    svg: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M23 7.3a3 3 0 0 0-2.1-2.1C19 4.7 12 4.7 12 4.7s-7 0-8.9.5A3 3 0 0 0 1 7.3C.5 9.2.5 12 .5 12s0 2.8.5 4.7a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-4.7.5-4.7s0-2.8-.5-4.7zM9.8 15.2V8.8l5.8 3.2-5.8 3.2z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "#instagram",
    svg: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.3 2.3.5.6.2 1 .5 1.5 1s.8.9 1 1.5c.2.4.4 1.1.5 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.9-.5 2.3-.2.6-.5 1-1 1.5s-.9.8-1.5 1c-.4.2-1.1.4-2.3.5-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.3-2.3-.5-.6-.2-1-.5-1.5-1s-.8-.9-1-1.5c-.2-.4-.4-1.1-.5-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.9.5-2.3.2-.6.5-1 1-1.5s.9-.8 1.5-1c.4-.2 1.1-.4 2.3-.5 1.3-.1 1.7-.1 4.9-.1zm0 2.2c-3.1 0-3.5 0-4.8.1-1 .1-1.6.2-2 .4-.5.2-.8.3-1.1.6-.3.3-.5.6-.6 1.1-.2.4-.3 1-.4 2-.1 1.3-.1 1.7-.1 4.8s0 3.5.1 4.8c.1 1 .2 1.6.4 2 .2.5.3.8.6 1.1.3.3.6.5 1.1.6.4.2 1 .3 2 .4 1.3.1 1.7.1 4.8.1s3.5 0 4.8-.1c1-.1 1.6-.2 2-.4.5-.2.8-.3 1.1-.6.3-.3.5-.6.6-1.1.2-.4.3-1 .4-2 .1-1.3.1-1.7.1-4.8s0-3.5-.1-4.8c-.1-1-.2-1.6-.4-2-.2-.5-.3-.8-.6-1.1-.3-.3-.6-.5-1.1-.6-.4-.2-1-.3-2-.4-1.3-.1-1.7-.1-4.8-.1zm0 3.7a5 5 0 1 1 0 9.9 5 5 0 0 1 0-9.9zm0 7.7a2.8 2.8 0 1 0 0-5.5 2.8 2.8 0 0 0 0 5.5zm6.3-8.7a1.2 1.2 0 1 1 0 2.3 1.2 1.2 0 0 1 0-2.3z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "#facebook",
    svg: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.6-4.7 1.3 0 2.7.2 2.7.2V8h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "X",
    href: "#x",
    svg: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M18.9 2h3.7l-8.1 9.2L24 22h-7.5l-5.9-6.8L4.7 22H1l8.7-9.9L0 2h7.7l5.3 6.1L18.9 2zm-1.3 17.8h2.1L6.5 4.1H4.2l13.4 15.7z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "#linkedin",
    svg: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4.98 3.5C4.98 4.88 3.86 6 2.48 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM0 8h5v14H0V8zm7 0h5v2.1c.7-1.2 2.6-2.5 5.4-2.5 5.8 0 6.6 3.8 6.6 8.7V22h-5v-6.6c0-1.6 0-3.8-2.4-3.8-2.4 0-2.8 1.9-2.8 3.6V22H7V8z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

export const MitraAssistantFeatureData = [
  {
    title: "It keeps your visitors engaged 24/7",
    description: "",
    active: false,
  },
  {
    title: "Gives prompt answers to questions using AI",
    description:
      "The chatbot ensures your users get suitable answers to their questions with the help of AI.",
    active: true,
  },
  {
    title: "Captures leads automatically",
    description: "",
    active: false,
  },
  {
    title: "Strongly represents your business online",
    description: "",
    active: false,
  },
];

export const TimelineDesignData = [
  {
    title: "Step 1: Add Your Website",
    description: "Create a property and connect your site in just seconds",
    active: true,
  },
  {
    title: "Step 2: Train Your Chatbot",
    description: "Add FAQs, a knowledge base, or custom flows",
    active: true,
  },
  {
    title: "Step 3: Go Live & Convert",
    description: "Start engaging visitors and capturing leads right away",
    active: false,
  },
  {
    title: "Step 4: Get Peace of Mind",
    description:
      "Once you are onboard, focus your core objectives while Chatbot handles your visitor.",
    active: false,
  },
];

export const chatbotFlowsFeature = {
  title: "Chatbot Flows",
  description: "Design automated conversation journeys for better engagement",
  image: "/images/chatbotFlows.avif",
};

export const FeaturesData = [
  {
    title: "AI-Powered Conversations",
    description:
      "Smart responses that grasp user intent and provide accurate answers",
    image: "/images/AI-PoweredConversations.avif",
  },
  {
    title: "Real-Time Chat",
    description: "Engage visitors the moment they arrive on your site",
    image: "/images/real-TimeChat.avif",
  },
];

export const secondaryFeaturesData = [
  {
    title: "Lead Capture",
    description:
      "Automatically gather user details and turn visitors into leads",
    image: "/images/LeadCaptionSvg.avif",
  },
  {
    title: "Advanced Analytics",
    description: "Monitor chats, performance, and conversion metrics",
    image: "/images/advancedAnalytics.avif",
  },
  {
    title: "Easy Integration",
    description: "Simple script integration and no technical hassle",
    image: "/images/easyIntegration.avif",
  },
];

export const UsecasesData = [
  {
    title: "Startups",
    description:
      "Perfect fit for startup website to streamline support and grow without the need for big teams",
    icon: StartupsIcon,
  },
  {
    title: "Agencies",
    description:
      "Agencies can easily manage multiple client websites for no extra costs",
    icon: AgenciesIcon,
  },
  {
    title: "E-commerce",
    description:
      "eCommerce website can Increase conversions and assist customers in real-time",
    icon: ShoppingBag,
  },
  {
    title: "SaaS Businesses",
    description:
      "Enhance onboarding and boost user engagement for SaaS businesses",
    icon: SassBusiness,
  },
];

export const IntegrationsData = [
  {
    title: "Works with all types of websites",
    image: "/images/websites.avif",
  },
  {
    title: "Accessible on mobile, tablet, and desktop",
    image: "/images/Accessible.avif",
  },
  {
    title: "Simple integration with any CMS or custom-built site",
    image: "/images/integration.avif",
  },
];

export const plansSectionData = [
  {
    title: "Free Plan",
    description: "Begin with essential features",
    icon: Triangle,
    features: ["No credit car required", "Easy to integrate"],
  },
  {
    title: "Pro Plan",
    description: "Unlock advanced tools and scale up",
    icon: Star,
    features: [
      "Get clear lead insight",
      "Instant support",
      "Premium features",
      "Access anywhere, everywhere",
    ],
  },
];

export const FAQ_INITIAL_VISIBLE_COUNT = 5;

export const faqsSectionData = [
  {
    question: "What is Queries Resolve Chatbot?",
    answer: (
      <>
        Queries Resolve is a true companion of every business, organization, and
        individual who wants to make a strong online presence for their
        customers. It is an AI-powered chatbot that helps businesses automate
        conversations on their website. It does a lot of things for users, such
        as;
        <ul className="list-disc pl-5">
          <li>Engages visitors</li>
          <li>Answers queries instantly</li>
          <li>Captures leads</li>
          <li>Improves overall customer experience</li>
          <li>
            The tool is capable of doing all these things without requiring
            human intervention.
          </li>
        </ul>
      </>
    ),
  },

  {
    question: "Can the chatbot capture leads?",
    answer: (
      <>
        Yes, the chatbot can automatically capture user information such as:
        <ul className="list-disc pl-5">
          <li>Name:</li>
          <li>Email:</li>
          <li>Phone number</li>
          <li>
            These leads are stored in your dashboard for easy access and
            follow-up.
          </li>
        </ul>
      </>
    ),
  },

  {
    question: "Can I track chatbot performance?",
    answer: (
      <>
        Yes, you can. We have given the Analytics section and it provides
        insights such as:
        <ul className="list-disc pl-5">
          <li>Number of chats</li>
          <li>User engagement</li>
          <li>Lead conversions</li>
          <li>Response performance</li>
          <li>This helps you optimize your chatbot strategy.</li>
        </ul>
      </>
    ),
  },

  {
    question: "What’s the difference between Free and Pro plans?",
    answer: (
      <>
        The Free plan is designed for basic usage and allows you to explore the
        core features of Queries Resolve, such as chatbot integration, limited
        chats, and basic analytics.
        <br />
        <strong>
          Apart from this, the Pro plan unlocks advanced capabilities,
          including:
        </strong>
        <ul className="list-disc pl-5">
          <li>Higher chat limits</li>
          <li>Advanced analytics and insights</li>
          <li>Lead management features</li>
          <li>Custom chatbot flows</li>
          <li>Priority support</li>
        </ul>
        <br />
        It is ideal for businesses looking to scale engagement and maximize
        conversions.
      </>
    ),
  },

  {
    question: "How do I upgrade from the Free to the Pro plan?",
    answer: (
      <>
        <strong>Upgrading is simple:</strong>
        <ul className="list-disc pl-5">
          <li>Go to your Dashboard</li>
          <li>Navigate to the Account or Billing section</li>
          <li>Select the Pro plan</li>
          <li>Complete the payment process</li>
        </ul>
        <br />
        Once upgraded, your account will instantly gain access to Pro features.
      </>
    ),
  },
];

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Tara F.",
    username: "Support Manager",
    review:
      "It saves us time, makes our actual activities easier, allows us to improve the quality of service, provides direct user feedback, and helps us improve at every opportunity.",
    avatar: "/images/testimonial/testimonial4.avif",
  },
  {
    id: 2,
    name: "Akib",
    username: "Restaurant Owner",
    review:
      "Intersting product, easy to integrate and use. Visitor insight is good",
    avatar: "/images/testimonial/testimonial1.avif",
  },
  {
    id: 3,
    name: "Kushal",
    username: "Founder",
    review:
      "It’s working well. But, it’s not something that I like this chatbot for. Lead capturing is excellent and I am fond of this",
    avatar: "/images/testimonial/testimonial2.avif",
  },
  {
    id: 4,
    name: "Varun",
    username: "Digital Marketing Manager",
    review:
      "It saves our team a lot of manual activity and really improves the quality of conversations. The user feedback has been very positive every opening day.",
    avatar: "/images/testimonial/testimonial3.avif",
  },
];

export const comparisonData: ComparisonFeature[] = [
  {
    feature: "AI Responses",
    queriesResolve: "yes",
    traditionalChat: "no",
    basicLiveChat: "no",
  },
  {
    feature: "24/7 Automation",
    queriesResolve: "yes",
    traditionalChat: "no",
    basicLiveChat: "no",
  },
  {
    feature: "Lead Capture",
    queriesResolve: "yes",
    traditionalChat: "partial",
    basicLiveChat: "no",
  },
  {
    feature: "Easy Setup",
    queriesResolve: "yes",
    traditionalChat: "partial",
    basicLiveChat: "yes",
  },
  {
    feature: "Smart Analytics",
    queriesResolve: "yes",
    traditionalChat: "no",
    basicLiveChat: "no",
  },
];

export const comparisonColumns = [
  {
    key: "queriesResolve",
    label: "QueriesResolve",
  },
  {
    key: "traditionalChat",
    label: "Traditional Chat",
  },
  {
    key: "basicLiveChat",
    label: "Basic Live Chat",
  },
] as const;
