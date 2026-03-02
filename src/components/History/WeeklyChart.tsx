import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DayData } from "../../hooks/useHistory";
import { useHydrationStore } from "../../store/useHydrationStore";

interface WeeklyChartProps {
  data: DayData[];
}

export default function WeeklyChart({ data }: WeeklyChartProps) {
  const dailyGoalMl = useHydrationStore((s) => s.dailyGoalMl);

  const chartData = [...data].reverse().map((d) => {
    const parts = d.dateKey.split("-");
    const dayLabel = `${parts[2]}/${parts[1]}`;
    return {
      name: dayLabel,
      consumedMl: d.consumedMl,
      metGoal: d.consumedMl >= dailyGoalMl,
    };
  });

  return (
    <div className="px-4 py-3">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
          <XAxis
            dataKey="name"
            tick={{ fill: "#888888", fontSize: 10 }}
            axisLine={{ stroke: "#2a2a2a" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#888888", fontSize: 10 }}
            axisLine={{ stroke: "#2a2a2a" }}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `${v / 1000}L` : `${v}`)}
          />
          <ReferenceLine
            y={dailyGoalMl}
            stroke="#888888"
            strokeDasharray="3 3"
            label={{
              value: "Meta",
              position: "right",
              fill: "#888888",
              fontSize: 10,
            }}
          />
          <Bar dataKey="consumedMl" radius={[3, 3, 0, 0]} maxBarSize={30}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.metGoal ? "#22c55e" : "#3b82f6"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
