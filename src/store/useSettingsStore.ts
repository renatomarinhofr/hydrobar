import { create } from "zustand";

export interface Settings {
  dailyGoalMl: number;
  unit: "ml" | "cups";
  cupSizeMl: number;
  defaultPortionMl: number;
  reminderIntervalMin: number;
  activeHoursStart: string;
  activeHoursEnd: string;
  soundEnabled: boolean;
  autostartEnabled: boolean;
}

interface SettingsState extends Settings {
  setDailyGoalMl: (v: number) => void;
  setUnit: (v: "ml" | "cups") => void;
  setCupSizeMl: (v: number) => void;
  setDefaultPortionMl: (v: number) => void;
  setReminderIntervalMin: (v: number) => void;
  setActiveHoursStart: (v: string) => void;
  setActiveHoursEnd: (v: string) => void;
  setSoundEnabled: (v: boolean) => void;
  setAutostartEnabled: (v: boolean) => void;
  hydrateSettings: (s: Partial<Settings>) => void;
  getSettings: () => Settings;
}

const defaults: Settings = {
  dailyGoalMl: 2000,
  unit: "ml",
  cupSizeMl: 250,
  defaultPortionMl: 200,
  reminderIntervalMin: 30,
  activeHoursStart: "08:00",
  activeHoursEnd: "20:00",
  soundEnabled: true,
  autostartEnabled: true,
};

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  ...defaults,

  setDailyGoalMl: (v) => set({ dailyGoalMl: v }),
  setUnit: (v) => set({ unit: v }),
  setCupSizeMl: (v) => set({ cupSizeMl: v }),
  setDefaultPortionMl: (v) => set({ defaultPortionMl: v }),
  setReminderIntervalMin: (v) => set({ reminderIntervalMin: v }),
  setActiveHoursStart: (v) => set({ activeHoursStart: v }),
  setActiveHoursEnd: (v) => set({ activeHoursEnd: v }),
  setSoundEnabled: (v) => set({ soundEnabled: v }),
  setAutostartEnabled: (v) => set({ autostartEnabled: v }),

  hydrateSettings: (s) => set(s),

  getSettings: () => {
    const state = get();
    return {
      dailyGoalMl: state.dailyGoalMl,
      unit: state.unit,
      cupSizeMl: state.cupSizeMl,
      defaultPortionMl: state.defaultPortionMl,
      reminderIntervalMin: state.reminderIntervalMin,
      activeHoursStart: state.activeHoursStart,
      activeHoursEnd: state.activeHoursEnd,
      soundEnabled: state.soundEnabled,
      autostartEnabled: state.autostartEnabled,
    };
  },
}));
