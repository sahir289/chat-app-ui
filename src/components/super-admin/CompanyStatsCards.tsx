import { Card } from "@/components/shared/Card";
import { formatSubscriptionStatus } from "@/utils/subscriptionDisplay";
import { Users, TableProperties, User, CreditCard } from "lucide-react";
import type { Company, Subscription } from "./types";

interface CompanyStatsCardsProps {
  company: Company;
  subscription: Subscription | null;
}

export function CompanyStatsCards({ company, subscription }: CompanyStatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
      <Card className="hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">Total Users</p>
            <p className="text-2xl font-bold text-slate-900">{company.usersCount || 0}</p>
          </div>
          <div className="rounded-full bg-blue-100 p-3">
            <Users className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">Properties</p>
            <p className="text-2xl font-bold text-slate-900">{company.propertiesCount || 0}</p>
          </div>
          <div className="rounded-full bg-emerald-100 p-3">
            <TableProperties className="h-6 w-6 text-emerald-600" />
          </div>
        </div>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">Total Leads</p>
            <p className="text-2xl font-bold text-slate-900">{company.leadsCount || 0}</p>
          </div>
          <div className="rounded-full bg-purple-100 p-3">
            <User className="h-6 w-6 text-purple-600" />
          </div>
        </div>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">Plan Status</p>
            <p className="text-lg font-bold text-slate-900">
              {subscription?.planTier === "PRO" || (!subscription && company.isPro)
                ? "Pro"
                : "Free"}
            </p>
            {subscription && (
              <p className="text-xs text-slate-500 mt-1">{formatSubscriptionStatus(subscription.status)}</p>
            )}
          </div>
          <div className="rounded-full bg-indigo-100 p-3">
            <CreditCard className="h-6 w-6 text-indigo-600" />
          </div>
        </div>
      </Card>
    </div>
  );
}

