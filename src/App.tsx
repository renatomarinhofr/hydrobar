import { useHydrationStore } from "./store/useHydrationStore";

function App() {
  const percentage = useHydrationStore((s) => s.percentage);

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-primary text-text-primary font-sans select-none overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <span className="text-sm font-semibold">HydroBar</span>
        <span className="text-xs text-text-secondary">{percentage}%</span>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-secondary text-sm">Phase 2 content goes here</p>
      </div>
    </div>
  );
}

export default App;
