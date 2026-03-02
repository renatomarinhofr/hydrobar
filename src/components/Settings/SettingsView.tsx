import { useSettingsStore } from "../../store/useSettingsStore";
import { useHydrationStore } from "../../store/useHydrationStore";
import { enable, disable, isEnabled } from "@tauri-apps/plugin-autostart";
import { useEffect, useState } from "react";

interface SettingsViewProps {
  onBack: () => void;
}

function NumberSetting({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  suffix: string;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs">{label}</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(min, value - step))}
          className="w-6 h-6 rounded-input bg-bg-card text-text-secondary hover:text-text-primary text-xs flex items-center justify-center"
        >
          -
        </button>
        <span className="text-xs w-16 text-center">
          {value}
          {suffix}
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + step))}
          className="w-6 h-6 rounded-input bg-bg-card text-text-secondary hover:text-text-primary text-xs flex items-center justify-center"
        >
          +
        </button>
      </div>
    </div>
  );
}

function ToggleSetting({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`w-9 h-5 rounded-full transition-colors relative ${
          value ? "bg-accent" : "bg-bg-card"
        }`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            value ? "left-[18px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function TimeSetting({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs">{label}</span>
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-bg-card text-text-primary text-xs rounded-input px-2 py-1 border border-border-subtle focus:border-accent focus:outline-none"
      />
    </div>
  );
}

export default function SettingsView({ onBack }: SettingsViewProps) {
  const settings = useSettingsStore();
  const resetHydration = useHydrationStore((s) => s.reset);
  const [autostartState, setAutostartState] = useState(settings.autostartEnabled);

  useEffect(() => {
    isEnabled().then(setAutostartState).catch(() => {});
  }, []);

  const handleAutostartToggle = async (enabled: boolean) => {
    try {
      if (enabled) {
        await enable();
      } else {
        await disable();
      }
      setAutostartState(enabled);
      settings.setAutostartEnabled(enabled);
    } catch {
      // ignore autostart errors
    }
  };

  const handleReset = () => {
    resetHydration();
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-primary text-text-primary font-sans select-none overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <button
          onClick={onBack}
          className="text-xs text-accent hover:text-accent-hover transition-colors"
        >
          ← Voltar
        </button>
        <span className="text-sm font-semibold">Configurações</span>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        <div className="mb-4">
          <h3 className="text-xs text-text-secondary font-medium mb-1 uppercase tracking-wider">
            Hidratação
          </h3>
          <div className="bg-bg-secondary rounded-card px-3 divide-y divide-border-subtle">
            <NumberSetting
              label="Meta diária"
              value={settings.dailyGoalMl}
              onChange={settings.setDailyGoalMl}
              min={500}
              max={5000}
              step={250}
              suffix="ml"
            />
            <NumberSetting
              label="Porção padrão"
              value={settings.defaultPortionMl}
              onChange={settings.setDefaultPortionMl}
              min={50}
              max={1000}
              step={50}
              suffix="ml"
            />
            <NumberSetting
              label="Tamanho do copo"
              value={settings.cupSizeMl}
              onChange={settings.setCupSizeMl}
              min={100}
              max={500}
              step={50}
              suffix="ml"
            />
            <div className="flex items-center justify-between py-2">
              <span className="text-xs">Unidade</span>
              <div className="flex gap-1">
                {(["ml", "cups"] as const).map((u) => (
                  <button
                    key={u}
                    onClick={() => settings.setUnit(u)}
                    className={`px-3 py-1 rounded-input text-xs ${
                      settings.unit === u
                        ? "bg-accent text-white"
                        : "bg-bg-card text-text-secondary"
                    }`}
                  >
                    {u === "ml" ? "ml" : "Copos"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-xs text-text-secondary font-medium mb-1 uppercase tracking-wider">
            Lembretes
          </h3>
          <div className="bg-bg-secondary rounded-card px-3 divide-y divide-border-subtle">
            <NumberSetting
              label="Intervalo"
              value={settings.reminderIntervalMin}
              onChange={settings.setReminderIntervalMin}
              min={5}
              max={120}
              step={5}
              suffix=" min"
            />
            <TimeSetting
              label="Início ativo"
              value={settings.activeHoursStart}
              onChange={settings.setActiveHoursStart}
            />
            <TimeSetting
              label="Fim ativo"
              value={settings.activeHoursEnd}
              onChange={settings.setActiveHoursEnd}
            />
            <ToggleSetting
              label="Som"
              value={settings.soundEnabled}
              onChange={settings.setSoundEnabled}
            />
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-xs text-text-secondary font-medium mb-1 uppercase tracking-wider">
            Sistema
          </h3>
          <div className="bg-bg-secondary rounded-card px-3 divide-y divide-border-subtle">
            <ToggleSetting
              label="Iniciar com sistema"
              value={autostartState}
              onChange={handleAutostartToggle}
            />
          </div>
        </div>

        <button
          onClick={handleReset}
          className="w-full py-2 bg-bg-secondary text-destructive text-xs font-medium rounded-card hover:bg-bg-card transition-colors"
        >
          Resetar dados de hoje
        </button>
      </div>
    </div>
  );
}
