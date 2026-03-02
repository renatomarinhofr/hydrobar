import { useState } from "react";
import { useReminderCountdown } from "../../hooks/useReminder";
import { invoke } from "@tauri-apps/api/core";

const PAUSE_OPTIONS = [
  { label: "15 min", value: 15 },
  { label: "30 min", value: 30 },
  { label: "1h", value: 60 },
  { label: "2h", value: 120 },
];

export default function NextReminderSection() {
  const { minutesLeft, isPaused } = useReminderCountdown();
  const [showPauseMenu, setShowPauseMenu] = useState(false);

  const handlePause = async (minutes: number) => {
    await invoke("pause_reminders", { durationMin: minutes });
    setShowPauseMenu(false);
  };

  const handleResume = async () => {
    await invoke("resume_reminders");
  };

  return (
    <div className="px-4 py-2 border-t border-border-subtle">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-secondary">
            {isPaused
              ? "Lembretes pausados"
              : `Próximo lembrete em ${minutesLeft} min`}
          </span>
        </div>
        <div className="relative">
          {isPaused ? (
            <button
              onClick={handleResume}
              className="text-xs text-accent hover:text-accent-hover transition-colors"
            >
              Retomar
            </button>
          ) : (
            <button
              onClick={() => setShowPauseMenu(!showPauseMenu)}
              className="text-xs text-text-secondary hover:text-text-primary transition-colors"
            >
              Pausar
            </button>
          )}
          {showPauseMenu && (
            <div className="absolute right-0 top-5 bg-bg-card border border-border-subtle rounded-card py-1 z-10 min-w-[100px]">
              {PAUSE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handlePause(opt.value)}
                  className="w-full text-left px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-colors"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
