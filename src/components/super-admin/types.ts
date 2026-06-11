import type { BillingCycleValue } from "@/utils/subscriptionDisplay";

export type CompanyUser = {
    id: string;
    name: string | null;
    email: string;
    role: string;
    isActive: boolean;
    createdAt: string;
    deletedAt?: string | null;
};

export type CompanyProperty = {
    id: string;
    name: string;
    domain: string | null;
    createdAt: string;
};

export type Company = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    slug: string | null;
    isActive: boolean;
    isSuspended: boolean;
    suspensionReason: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt?: string | null;
    isPro?: boolean;
    ownerEmail?: string | null;
    ownerName?: string | null;
    users?: CompanyUser[];
    properties?: CompanyProperty[];
    propertiesCount?: number;
    usersCount?: number;
    leadsCount?: number;
    /** Super Admin — OpenAI chat model ids this company may use */
    allowedOpenAiChatModels?: string[];
};

export type CompaniesResponse = {
    companies: Company[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};

export type Subscription = {
    id: string;
    companyId: string;
    planTier: "FREE" | "PRO";
    billingCycle: BillingCycleValue | null;
    status: string;
    subscriptionStartDate?: string | null;
    billingAnchorDay?: number | null;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    nextBillingAt?: string | null;
    cancelAtPeriodEnd: boolean;
    isPro?: boolean;
};

export type UpgradeRequest = {
    id: string;
    companyId: string;
    name: string;
    companyName: string;
    email: string;
    phone?: string | null;
    message?: string | null;
    status: string;
    notes?: string | null;
    processedById?: string | null;
    processedAt?: string | null;
    createdAt: string;
    updatedAt: string;
};

export type UpgradeRequestCompany = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isPro: boolean;
};

export type ProcessedByUser = {
    id: string;
    name: string | null;
    email: string;
};

export type UpgradeRequestAdmin = UpgradeRequest & {
    company?: UpgradeRequestCompany;
    processedBy?: ProcessedByUser | null;
};

export type SuperAdminCompanyOption = {
    id: string;
    name: string;
    email: string;
};

export type ModuleFlag = {
    id: string;
    companyId: string;
    feature: string;
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
};

export type SuperAdminUser = {
    id: string;
    email: string;
    name: string | null;
    role: string;
    isActive: boolean;
    avatarUrl: string | null;
    createdAt: string;
    updatedAt: string;
    lastSeen: string | null;
    company: {
        id: string;
        name: string;
        slug: string | null;
    } | null;
};

export type SuperAdminUsersResponse = {
    users: SuperAdminUser[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};

export type ModuleAccess = {
    companyId: string;
    isPro: boolean;
    modules: Array<{ moduleKey: string; isEnabled: boolean; isOverridden: boolean }>;
};

export type AiUsageSummary = {
    monthlyCreditsAssigned: number;
    monthlyCreditsUsed: number;
    monthlyCreditsRemaining: number;
    topupCreditsAssigned: number;
    topupCreditsUsed: number;
    topupCreditsRemaining: number;
    totalCreditsAssigned: number;
    creditsUsed: number;
    creditsRemaining: number;
    tokensPerCredit: number;
    tokenLimit: number;
    tokensUsed: number;
    tokensRemaining: number;
    promptTokensUsed: number;
    completionTokensUsed: number;
    totalTokensUsed: number;
    resetDate: string;
    status: "active" | "limit_reached";
};

/** Returned by `/api/ai/usage` — no token metrics (super admin only). */
export type AiUsageSummaryPublic = Omit<
    AiUsageSummary,
    | "tokenLimit"
    | "tokensUsed"
    | "tokensRemaining"
>;

export type AiUsageHistoryItem = {
    usedAt: string;
    usageCount: number;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    creditsConsumed: number;
    topupCreditsConsumed: number;
};

export type AiUsageHistory = {
    items: AiUsageHistoryItem[];
    totals: {
        promptTokensUsed: number;
        completionTokensUsed: number;
        totalTokensUsed: number;
        creditsConsumed: number;
    };
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};

/** Returned by `/api/ai/usage-history` — credits only (company dashboard). */
export type AiUsageHistoryPublicItem = Pick<
    AiUsageHistoryItem,
    "usedAt" | "usageCount" | "creditsConsumed" | "topupCreditsConsumed"
>;

export type AiUsageHistoryPublic = {
    items: AiUsageHistoryPublicItem[];
    totals: {
        creditsConsumed: number;
    };
    pagination: AiUsageHistory["pagination"];
};

export type AiCreditsAddonRequest = {
    id: string;
    companyId: string;
    message: string | null;
    requestedCredits: number | null;
    status: "PENDING" | "FULFILLED" | "REJECTED";
    notes: string | null;
    processedById: string | null;
    processedAt: string | null;
    createdAt: string;
    updatedAt: string;
};

export type AiCreditsAddonRequestAdmin = AiCreditsAddonRequest & {
    company: { id: string; name: string; email: string | null };
    processedBy: { id: string; name: string | null; email: string } | null;
};

export type PlatformStats = {
    totalCompanies: number;
    totalUsers: number;
    activeUsers: number;
    proUsers: number;
    freeTrialUsers: number;
    totalLeads: number;
};

