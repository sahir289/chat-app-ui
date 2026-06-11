"use client";
// Reusable Metric Card Component
interface MetricCardProps {
    label: string;
    value: string | number;
  }
  
  export default function MetricCard({ label, value }: MetricCardProps) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-medium text-slate-500">{label}</div>
        <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
      </div>
    );
  }