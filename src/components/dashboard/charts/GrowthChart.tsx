"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface GrowthChartData {
  name: string;
  current: number;
  previous: number;
}

interface GrowthChartProps {
  data: GrowthChartData[];
  title?: string;
}

export function GrowthChart({ data, title = "Growth Comparison" }: GrowthChartProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      {title && (
        <h3 className="mb-6 text-lg font-bold text-slate-900">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="name"
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            style={{ fontWeight: 500 }}
          />
          <YAxis
            stroke="#64748b"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            style={{ fontWeight: 500 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              fontSize: "12px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              padding: "12px"
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", paddingTop: "20px" }}
            iconType="square"
          />
          <Bar
            dataKey="previous"
            fill="#91A3B0"
            radius={[6, 6, 0, 0]}
            name="Previous Period"
          />
          <Bar
            dataKey="current"
            fill="#2D68C4"
            radius={[6, 6, 0, 0]}
            name="Current Period"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

