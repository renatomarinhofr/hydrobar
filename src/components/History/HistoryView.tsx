import { useState } from "react";
import { useHistory } from "../../hooks/useHistory";
import { formatMl } from "../../utils/hydration";
import DayTimeline from "./DayTimeline";
import WeeklyChart from "./WeeklyChart";

interface HistoryViewProps {
  onBack: () => void;
}

type Tab = "today" | "7days" | "30days";

export default function HistoryView({ onBack }: HistoryViewProps) {
  const [tab, setTab] = useState<Tab>("today");
  const days = tab === "today" ? 1 : tab === "7days" ? 7 : 30;
  const { data, totalConsumed, streak, isLoading } = useHistory(days);

  const tabs: { key: Tab; label: string }[] = [
    { key: "today", label: "Hoje" },
    { key: "7days", label: "7 dias" },
    { key: "30days", label: "30 dias" },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-primary text-text-primary font-sans select-none overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <button
          onClick={onBack}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          ← Voltar
        </button>
        <span className="text-sm font-semibold">Histórico</span>
        <div className="w-10" />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-subtle">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${
              tab === t.key
                ? "text-accent border-b-2 border-accent"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <span className="text-xs text-text-secondary">Carregando...</span>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* Stats */}
          <div className="flex gap-3 px-4 py-3">
            <div className="flex-1 bg-bg-secondary rounded-card p-3">
              <span className="text-xs text-text-secondary block">Total</span>
              <span className="text-sm font-semibold">{formatMl(totalConsumed)}</span>
            </div>
            <div className="flex-1 bg-bg-secondary rounded-card p-3">
              <span className="text-xs text-text-secondary block">Sequência</span>
              <span className="text-sm font-semibold">
                {streak} {streak === 1 ? "dia" : "dias"}
              </span>
            </div>
          </div>

          {tab === "today" && data[0] ? (
            <DayTimeline entries={data[0].entries} />
          ) : (
            <WeeklyChart data={data} />
          )}
        </div>
      )}
    </div>
  );
}
