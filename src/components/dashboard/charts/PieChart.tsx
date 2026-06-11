"use client";

import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface PieChartData {
  name: string;
  value: number;
  color: string;
  [key: string]: any; // Index signature for Recharts compatibility
}

interface PieChartProps {
  data: PieChartData[];
  title?: string;
}

const COLORS = ["#2D68C4", "#10b981", "#f59e0b", "#ef4444", "#91A3B0"];

function renderPieLabel({
  percent,
  x,
  y,
  cx,
}: {
  percent?: number;
  x?: number;
  y?: number;
  cx?: number;
}) {
  const pct = typeof percent === "number" ? Math.round(percent * 100) : 0;
  const isRight = typeof x === "number" && typeof cx === "number" ? x >= cx : true;
  const dx = isRight ? 10 : -10;

  // Legend already shows "name + color", so keep the label compact.
  // Hide tiny slices to avoid clutter.
  if (pct < 5) return null;
  const label = `${pct}%`;
  return (
    <text
      x={(x ?? 0) + dx}
      y={y ?? 0}
      textAnchor={isRight ? "start" : "end"}
      dominantBaseline="central"
      fontSize={12}
      fontWeight={600}
      fill="#334155"
    >
      {label}
    </text>
  );
}

export function PieChart({ data, title = "Distribution" }: PieChartProps) {
  return (
    <div className="overflow-visible rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      {title && (
        <h3 className="mb-6 text-lg font-bold text-slate-900">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={340}>
        <RechartsPieChart margin={{ top: 16, right: 64, bottom: 8, left: 64 }}>
          <Pie
            data={data}
            cx="50%"
            // Lift the pie slightly to leave room for legend inside the SVG.
            cy="42%"
            labelLine
            label={renderPieLabel}
            // Percent-based radius scales with container size reliably across Recharts versions.
            outerRadius="60%"
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              fontSize: "12px",
              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
              padding: "12px",
            }}
          />
          <Legend
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{ fontSize: "12px", paddingTop: "16px" }}
            iconType="circle"
          />
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}

