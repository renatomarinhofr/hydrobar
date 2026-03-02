import { useState } from "react";
import { useHydrationStore } from "../../store/useHydrationStore";
import { mlToCups, cupsToMl } from "../../utils/hydration";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";

const ML_PRESETS = [150, 200, 300, 500];
const CUP_PRESETS = [1, 1.5, 2, 3];

export default function QuickLogSection() {
  const unit = useHydrationStore((s) => s.unit);
  const cupSizeMl = useHydrationStore((s) => s.cupSizeMl);
  const selectedAmount = useHydrationStore((s) => s.selectedAmount);
  const customAmount = useHydrationStore((s) => s.customAmount);
  const setSelectedAmount = useHydrationStore((s) => s.setSelectedAmount);
  const setCustomAmount = useHydrationStore((s) => s.setCustomAmount);
  const toggleUnit = useHydrationStore((s) => s.toggleUnit);
  const addWater = useHydrationStore((s) => s.addWater);

  const [isCustom, setIsCustom] = useState(false);

  const presets = unit === "ml" ? ML_PRESETS : CUP_PRESETS;

  const formatPreset = (v: number) =>
    unit === "ml" ? `${v}ml` : `${v} ${v === 1 ? "copo" : "copos"}`;

  const handlePresetClick = (preset: number) => {
    setIsCustom(false);
    const ml = unit === "ml" ? preset : cupsToMl(preset, cupSizeMl);
    setSelectedAmount(ml);
  };

  const handleCustomChange = (value: string) => {
    const num = parseFloat(value) || 0;
    setCustomAmount(num);
    const ml = unit === "ml" ? num : cupsToMl(num, cupSizeMl);
    setSelectedAmount(ml);
  };

  const handleLog = async () => {
    const amount = isCustom
      ? unit === "ml"
        ? customAmount
        : cupsToMl(customAmount, cupSizeMl)
      : selectedAmount;
    if (amount <= 0) return;
    addWater(amount);
    await getCurrentWebviewWindow().hide();
  };

  const displaySelected =
    unit === "ml"
      ? `${selectedAmount}ml`
      : `${mlToCups(selectedAmount, cupSizeMl)} ${mlToCups(selectedAmount, cupSizeMl) === 1 ? "copo" : "copos"}`;

  return (
    <div className="px-4 py-3 border-t border-border-subtle">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-text-secondary">Registrar água</span>
        <button
          onClick={toggleUnit}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          {unit === "ml" ? "Copos" : "ml"}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-2">
        {presets.map((preset) => {
          const ml = unit === "ml" ? preset : cupsToMl(preset, cupSizeMl);
          const active = !isCustom && selectedAmount === ml;
          return (
            <button
              key={preset}
              onClick={() => handlePresetClick(preset)}
              className={`py-1.5 rounded-input text-xs font-medium transition-colors ${
                active
                  ? "bg-accent text-white"
                  : "bg-bg-card text-text-secondary hover:text-text-primary"
              }`}
            >
              {formatPreset(preset)}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 mb-3">
        <input
          type="number"
          min={0}
          placeholder={unit === "ml" ? "ml" : "copos"}
          value={isCustom && customAmount > 0 ? customAmount : ""}
          onFocus={() => setIsCustom(true)}
          onChange={(e) => handleCustomChange(e.target.value)}
          className="flex-1 bg-bg-card text-text-primary text-xs rounded-input px-3 py-1.5 border border-border-subtle focus:border-accent focus:outline-none"
        />
      </div>

      <button
        onClick={handleLog}
        className="w-full py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-input transition-colors"
      >
        Bebi água — {displaySelected}
      </button>
    </div>
  );
}
