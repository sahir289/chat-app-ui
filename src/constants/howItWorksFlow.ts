export type ImplementationStatus = "implemented" | "pro_feature" | "in_progress";

export interface FlowStep {
  title: string;
  route: string;
  summary: string;
  implementationStatus: ImplementationStatus;
}

export interface FlowPhase {
  title: string;
  summary: string;
  steps: FlowStep[];
}

export interface RuntimeFlowStep {
  title: string;
  summary: string;
}

export interface ModuleItem {
  name: string;
  route: string;
  summary: string;
  implementationStatus: ImplementationStatus;
}

export interface ModuleGroup {
  title: string;
  summary: string;
  modules: ModuleItem[];
}

export const FLOW_PHASES: FlowPhase[] = [
  {
    title: "Account And Access Flow",
    summary: "User onboarding from registration to secured login and team access.",
    steps: [
      {
        title: "Create account",
        route: "/auth/register",
        summary: "Sign up with name, email, password, and optional company name.",
        implementationStatus: "implemented",
      },
      {
        title: "Verify email",
        route: "/verify-email?token=...",
        summary: "Email verification link activates account and blocks unverified login.",
        implementationStatus: "implemented",
      },
      {
        title: "Login with optional 2FA",
        route: "/auth/login",
        summary: "Password login with optional two-factor verification before session start.",
        implementationStatus: "implemented",
      },
      {
        title: "Team invite completion",
        route: "/auth/complete-invite",
        summary: "Invited agents/admins accept invite and set their login password.",
        implementationStatus: "implemented",
      },
    ],
  },
  {
    title: "Property Setup Flow",
    summary: "Workspace setup from dashboard entry to chatbot deployment for each property.",
    steps: [
      {
        title: "Open dashboard workspace",
        route: "/dashboard",
        summary: "User enters property-scoped dashboard with role-aware navigation.",
        implementationStatus: "implemented",
      },
      {
        title: "Create property and generate snippet",
        route: "/dashboard/properties",
        summary: "Create property and copy embeddable widget script snippet.",
        implementationStatus: "implemented",
      },
      {
        title: "Configure widget settings",
        route: "/dashboard/properties/:propertyId/settings",
        summary: "Customize branding, colors, welcome text, position, and AI behavior.",
        implementationStatus: "implemented",
      },
      {
        title: "Train chatbot knowledge",
        route: "/dashboard/properties/:propertyId/training",
        summary: "Add text, URL, and PDF knowledge sources with processing and search tests.",
        implementationStatus: "implemented",
      },
    ],
  },
  {
    title: "Operations And Optimization Flow",
    summary: "Post go-live operations for support teams, analytics, automation, and integrations.",
    steps: [
      {
        title: "Handle live conversations",
        route: "/dashboard/chats",
        summary: "Real-time chat handling with visitor status, typing, notes, and edits.",
        implementationStatus: "implemented",
      },
      {
        title: "Track leads and visitors",
        route: "/dashboard/leads",
        summary: "Lead management and visitor profile tracking for each property.",
        implementationStatus: "implemented",
      },
      {
        title: "Analyze performance",
        route: "/dashboard/analytics",
        summary: "Overview metrics, ratings, conversion metrics, and agent performance.",
        implementationStatus: "implemented",
      },
      {
        title: "Automate responses",
        route: "/dashboard/chatbot-flows",
        summary: "Manage FAQs, quick replies, and trigger-based chatbot flows.",
        implementationStatus: "implemented",
      },
      {
        title: "Integrate and scale",
        route: "/dashboard/webhooks",
        summary: "API keys and webhooks are available as Pro-gated capabilities.",
        implementationStatus: "pro_feature",
      },
    ],
  },
  {
    title: "Subscription And Growth Flow",
    summary: "Upgrade management and advanced usage expansion after go-live.",
    steps: [
      {
        title: "Manage billing and upgrades",
        route: "/dashboard/company",
        summary: "Track billing state and submit upgrade requests for Pro access.",
        implementationStatus: "implemented",
      },
    ],
  },
];

export const RUNTIME_FLOW_STEPS: RuntimeFlowStep[] = [
  {
    title: "Visitor opens widget",
    summary: "Embedded script loads widget and starts a property-specific chat session.",
  },
  {
    title: "Message routing",
    summary: "Messages route to bot or agent channels with realtime socket events.",
  },
  {
    title: "Knowledge and automation",
    summary: "AI can use trained sources, FAQs, quick replies, and chatbot flow rules.",
  },
  {
    title: "Lead capture and visitor profiling",
    summary: "Lead data and visitor metadata are captured and linked to the property.",
  },
  {
    title: "Insights and actions",
    summary: "Team monitors analytics, exports leads, and iterates settings over time.",
  },
];

export const MODULE_GROUPS: ModuleGroup[] = [
  {
    title: "Authentication And Security",
    summary: "Core identity, account recovery, email verification, and 2FA controls.",
    modules: [
      {
        name: "Register and Login",
        route: "/auth/register",
        summary: "Account signup, login, session restore, and role-aware redirects.",
        implementationStatus: "implemented",
      },
      {
        name: "Email Verification",
        route: "/verify-email",
        summary: "Verification token flow with resend and failure handling states.",
        implementationStatus: "implemented",
      },
      {
        name: "Forgot and Reset Password",
        route: "/auth/forgot-password",
        summary: "Password reset request and token-based reset completion flow.",
        implementationStatus: "implemented",
      },
      {
        name: "Two-Factor Authentication",
        route: "/dashboard/settings",
        summary: "2FA setup, verification, disable flow, and backup code management.",
        implementationStatus: "implemented",
      },
      {
        name: "Team Invite Acceptance",
        route: "/accept-invite",
        summary: "Invite token validation and new password setup for invited users.",
        implementationStatus: "implemented",
      },
    ],
  },
  {
    title: "Chatbot Workspace Modules",
    summary: "Property management, chatbot behavior configuration, and support operations.",
    modules: [
      {
        name: "Dashboard Overview",
        route: "/dashboard",
        summary: "Live cards, activity feed, inbox panel, and overview charts.",
        implementationStatus: "implemented",
      },
      {
        name: "Properties And Snippets",
        route: "/dashboard/properties",
        summary: "Property CRUD operations and copyable widget embed snippets.",
        implementationStatus: "implemented",
      },
      {
        name: "Knowledge Base Training",
        route: "/dashboard/knowledge",
        summary: "Knowledge source listing and property-level training workflow.",
        implementationStatus: "implemented",
      },
      {
        name: "Live Chats",
        route: "/dashboard/chats",
        summary: "Realtime chat inbox, messaging, typing, and visitor context.",
        implementationStatus: "implemented",
      },
      {
        name: "Leads, Visitors, Analytics",
        route: "/dashboard/analytics",
        summary: "Acquisition tracking and performance monitoring modules.",
        implementationStatus: "implemented",
      },
      {
        name: "FAQs, Quick Replies, Chatbot Flows",
        route: "/dashboard/faqs",
        summary: "Automation management for repeat questions and trigger responses.",
        implementationStatus: "implemented",
      },
    ],
  },
  {
    title: "Monetization And Integrations",
    summary: "Plan management and external integration features, including Pro-only modules.",
    modules: [
      {
        name: "Billing And Upgrade Requests",
        route: "/dashboard/company",
        summary: "Billing overview and Pro request submission for account upgrade.",
        implementationStatus: "implemented",
      },
      {
        name: "Webhooks",
        route: "/dashboard/webhooks",
        summary: "Outgoing event subscriptions with test delivery support.",
        implementationStatus: "pro_feature",
      },
      {
        name: "Integrations Hub",
        route: "/dashboard/integrations",
        summary: "Dedicated integrations landing page is not complete yet.",
        implementationStatus: "in_progress",
      },
    ],
  },
];
