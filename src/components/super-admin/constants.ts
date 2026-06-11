import {
    ArrowUpCircle,
    BarChart3,
    Building2,
    LayoutDashboard,
    User,
    type LucideIcon,
} from "lucide-react";
import { WEBSITE_ANALYTICS_ROUTES } from "@/components/super-admin/website-analytics/types";

export const SUPER_ADMIN_UPGRADE_REQUESTS_HREF = "/platform-prime/upgrade-requests";

export const SUPER_ADMIN_NAV_LINKS: Array<{
    href: string;
    label: string;
    icon: LucideIcon;
}> = [
    { href: "/platform-prime", label: "Overview", icon: LayoutDashboard },
    { href: "/platform-prime/companies", label: "Companies", icon: Building2 },
    { href: "/platform-prime/users", label: "Users", icon: User },
    { href: SUPER_ADMIN_UPGRADE_REQUESTS_HREF, label: "Upgrade Requests", icon: ArrowUpCircle },
    { href: WEBSITE_ANALYTICS_ROUTES.overview, label: "Website Analytics", icon: BarChart3 },
];
