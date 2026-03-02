import { WaterEntry } from "../../store/useHydrationStore";
import { formatMl } from "../../utils/hydration";

interface DayTimelineProps {
  entries: WaterEntry[];
}

export default function DayTimeline({ entries }: DayTimelineProps) {
  if (entries.length === 0) {
    return (
      <div className="px-4 py-6 text-center">
        <span className="text-xs text-text-secondary">Nenhum registro hoje</span>
      </div>
    );
  }

  return (
    <div className="px-4 py-3">
      <div className="relative pl-4">
        {/* Vertical line */}
        <div className="absolute left-[5px] top-1 bottom-1 w-[2px] bg-border-subtle" />

        {entries.map((entry, i) => (
          <div key={`${entry.time}-${i}`} className="relative flex items-center gap-3 py-1.5">
            {/* Dot */}
            <div className="absolute left-[-11px] w-[10px] h-[10px] rounded-full bg-accent border-2 border-bg-primary" />
            <span className="text-xs text-text-secondary w-12">{entry.time}</span>
            <span className="text-xs text-text-primary">{formatMl(entry.amountMl)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
