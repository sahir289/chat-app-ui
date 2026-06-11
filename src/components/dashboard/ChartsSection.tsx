import { useMemo } from "react";
import { motion } from "framer-motion";
import { LineChart } from "./charts/LineChart";
import { PieChart } from "./charts/PieChart";
import { GrowthChart } from "./charts/GrowthChart";
import type { DashboardOverview } from "../../hooks/useDashboardOverview";

interface ChartsSectionProps {
  overview: DashboardOverview | null;
}

export function ChartsSection({ overview }: ChartsSectionProps) {
  const lineChartData = useMemo(() => {
    const days: Array<{ name: string; chats: number; visitors: number }> = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const index = 6 - i;
      const chats = 8 + (index % 4) * 3;
      const visitors = 16 + (index % 4) * 5;
      days.push({ name: dayName, chats, visitors });
    }
    return days;
  }, []);

  const pieChartData = useMemo(() => {
    const active = overview?.activeChats ?? 0;
    const closed = overview?.closedChats ?? 0;

    return [
      {
        name: "Active",
        value: active,
        color: "#10b981",
      },
      {
        name: "Closed",
        value: closed,
        color: "#64748b",
      },
    ].filter((item) => item.value > 0);
  }, [overview]);

  const growthChartData = useMemo(() => {
    const weeks = ["Week 1", "Week 2", "Week 3", "Week 4"];
    return weeks.map((week, idx) => ({
      name: week,
      previous: 25 + idx * 6,
      current: 35 + idx * 7,
    }));
  }, []);

  return (
    <>
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-2"
        >
          <LineChart
            title="Chats & Visitors Trend (Last 7 Days)"
            data={lineChartData}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <PieChart title="Chat Status Distribution" data={pieChartData} />
        </motion.div>
      </section>

      <section className="mt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <GrowthChart title="Weekly Growth Comparison" data={growthChartData} />
        </motion.div>
      </section>
    </>
  );
}
