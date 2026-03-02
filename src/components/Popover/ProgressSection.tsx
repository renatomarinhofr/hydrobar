import { useHydrationStore } from "../../store/useHydrationStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import { formatMl, getHydrationStatus } from "../../utils/hydration";

const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const statusLabels: Record<string, { label: string; color: string }> = {
  "on-track": { label: "No prazo", color: "text-accent" },
  behind: { label: "Atrasado", color: "text-warning" },
  "goal-met": { label: "Meta atingida", color: "text-success" },
};

export default function ProgressSection() {
  const consumedMl = useHydrationStore((s) => s.consumedMl);
  const dailyGoalMl = useHydrationStore((s) => s.dailyGoalMl);
  const percentage = useHydrationStore((s) => s.percentage);

  const offset = CIRCUMFERENCE - (Math.min(percentage, 100) / 100) * CIRCUMFERENCE;
  const remaining = Math.max(0, dailyGoalMl - consumedMl);

  const activeStart = useSettingsStore((s) => s.activeHoursStart);
  const activeEnd = useSettingsStore((s) => s.activeHoursEnd);
  const startHour = parseInt(activeStart.split(":")[0], 10);
  const endHour = parseInt(activeEnd.split(":")[0], 10);
  const currentHour = new Date().getHours();
  const status = getHydrationStatus(consumedMl, dailyGoalMl, currentHour, startHour, endHour);
  const { label, color } = statusLabels[status];

  return (
    <div className="flex flex-col items-center py-4">
      <div className="relative w-[150px] h-[150px]">
        <svg width="150" height="150" className="-rotate-90">
          <circle
            cx="75"
            cy="75"
            r={RADIUS}
            fill="none"
            stroke="#2a2a2a"
            strokeWidth="8"
          />
          <circle
            cx="75"
            cy="75"
            r={RADIUS}
            fill="none"
            stroke={percentage >= 100 ? "#22c55e" : "#3b82f6"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold">{percentage}%</span>
          <span className="text-xs text-text-secondary">
            {formatMl(consumedMl)} / {formatMl(dailyGoalMl)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <span className={`text-xs font-medium ${color}`}>{label}</span>
        <span className="text-xs text-text-secondary">
          Faltam {formatMl(remaining)}
        </span>
      </div>
    </div>
  );
}
