import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { useHydrationStore } from "./store/useHydrationStore";
import { usePersistence } from "./hooks/usePersistence";
import { useReminder } from "./hooks/useReminder";
import ProgressSection from "./components/Popover/ProgressSection";
import QuickLogSection from "./components/Popover/QuickLogSection";
import RecentLogsSection from "./components/Popover/RecentLogsSection";
import NextReminderSection from "./components/Popover/NextReminderSection";
import SettingsView from "./components/Settings/SettingsView";
import HistoryView from "./components/History/HistoryView";

export type AppView = "main" | "settings" | "history";

function App() {
  const percentage = useHydrationStore((s) => s.percentage);
  const [currentView, setCurrentView] = useState<AppView>("main");
  const { isLoaded } = usePersistence();
  useReminder();

  // Listen for tray context menu navigation
  useEffect(() => {
    const unlisten = listen("navigate-settings", () => {
      setCurrentView("settings");
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex flex-col h-screen w-screen bg-bg-primary text-text-primary font-sans select-none overflow-hidden items-center justify-center">
        <span className="text-xs text-text-secondary">Carregando...</span>
      </div>
    );
  }

  if (currentView === "settings") {
    return <SettingsView onBack={() => setCurrentView("main")} />;
  }

  if (currentView === "history") {
    return <HistoryView onBack={() => setCurrentView("main")} />;
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-primary text-text-primary font-sans select-none overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <span className="text-sm font-semibold">HydroBar</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-secondary">{percentage}%</span>
          <button
            onClick={() => setCurrentView("settings")}
            className="text-text-secondary hover:text-text-primary transition-colors"
            title="Configurações"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <ProgressSection />
        <NextReminderSection />
        <QuickLogSection />
        <RecentLogsSection onNavigateHistory={() => setCurrentView("history")} />
      </div>
    </div>
  );
}

export default App;
