import { Card } from "@/components/shared/Card";
import type { Company } from "./types";

interface CompanyDetailsCardProps {
  company: Company;
}

export function CompanyDetailsCard({ company }: CompanyDetailsCardProps) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Company Details</h2>
      </div>

      <div className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-600">Company Name</span>
            <span className="text-sm font-medium text-slate-900">{company.name}</span>
          </div>
          {company.email && (
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Email</span>
              <span className="text-sm font-medium text-slate-900">{company.email}</span>
            </div>
          )}
          {company.phone && (
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Phone</span>
              <span className="text-sm font-medium text-slate-900">{company.phone}</span>
            </div>
          )}
          {company.slug && (
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-600">Slug</span>
              <span className="text-sm font-medium text-slate-900">/{company.slug}</span>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-sm text-slate-600">Created</span>
            <span className="text-sm font-medium text-slate-900">
              {new Date(company.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-slate-600">Last Updated</span>
            <span className="text-sm font-medium text-slate-900">
              {new Date(company.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

