"use client";

import {
  LineChart as RechartsLineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type SparklinePoint = {
  x: string;
  y: number;
};

export function Sparkline({
  data,
  stroke = "#5B5FF5",
}: {
  data: SparklinePoint[];
  stroke?: string;
}) {
  return (
    <div className="h-10 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <Tooltip
            cursor={false}
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              fontSize: "12px",
              boxShadow: "0 4px 10px -6px rgb(0 0 0 / 0.25)",
              padding: "8px 10px",
            }}
            labelStyle={{ display: "none" }}
            formatter={(value: number) => [value, ""]}
          />
          <Line
            type="monotone"
            dataKey="y"
            stroke={stroke}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 3 }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}

