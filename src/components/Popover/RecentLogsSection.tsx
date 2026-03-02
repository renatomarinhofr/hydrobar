import { useHydrationStore } from "../../store/useHydrationStore";
import { formatMl } from "../../utils/hydration";

interface RecentLogsSectionProps {
  onNavigateHistory: () => void;
}

export default function RecentLogsSection({ onNavigateHistory }: RecentLogsSectionProps) {
  const entries = useHydrationStore((s) => s.entries);

  const recentEntries = entries.slice(-5).reverse();

  if (recentEntries.length === 0) {
    return (
      <div className="px-4 py-3 border-t border-border-subtle">
        <span className="text-xs text-text-secondary">
          Nenhum registro hoje
        </span>
      </div>
    );
  }

  return (
    <div className="px-4 py-3 border-t border-border-subtle">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-text-secondary">Registros recentes</span>
        <button
          onClick={onNavigateHistory}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          Ver histórico
        </button>
      </div>
      <div className="space-y-1">
        {recentEntries.map((entry, i) => (
          <div
            key={`${entry.time}-${i}`}
            className="flex items-center justify-between text-xs"
          >
            <span className="text-text-secondary">{entry.time}</span>
            <span className="text-text-primary">{formatMl(entry.amountMl)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
