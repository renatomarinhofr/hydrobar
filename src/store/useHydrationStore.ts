import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { formatTime } from "../utils/date";

export interface WaterEntry {
  time: string;
  amountMl: number;
}

interface HydrationState {
  dailyGoalMl: number;
  consumedMl: number;
  percentage: number;
  entries: WaterEntry[];
  selectedAmount: number;
  customAmount: number;
  unit: "ml" | "cups";
  cupSizeMl: number;

  addWater: (amountMl: number) => void;
  setSelectedAmount: (ml: number) => void;
  setCustomAmount: (amount: number) => void;
  toggleUnit: () => void;
  reset: () => void;
  setDailyGoalMl: (goal: number) => void;
  setCupSizeMl: (size: number) => void;
  setUnit: (unit: "ml" | "cups") => void;
  hydrateFromDisk: (data: { entries: WaterEntry[]; consumedMl: number }) => void;
}

export const useHydrationStore = create<HydrationState>()((set, get) => ({
  dailyGoalMl: 2000,
  consumedMl: 0,
  percentage: 0,
  entries: [],
  selectedAmount: 200,
  customAmount: 0,
  unit: "ml",
  cupSizeMl: 250,

  addWater: (amountMl: number) => {
    const state = get();
    const newConsumed = state.consumedMl + amountMl;
    const newPct = Math.min(100, Math.round((newConsumed / state.dailyGoalMl) * 100));
    const entry: WaterEntry = { time: formatTime(new Date()), amountMl };

    set({
      consumedMl: newConsumed,
      percentage: newPct,
      entries: [...state.entries, entry],
    });

    invoke("update_tray_title", { percentage: newPct }).catch(() => {});
  },

  setSelectedAmount: (ml: number) => set({ selectedAmount: ml }),
  setCustomAmount: (amount: number) => set({ customAmount: amount }),

  toggleUnit: () =>
    set((s) => ({ unit: s.unit === "ml" ? "cups" : "ml" })),

  reset: () =>
    set({
      consumedMl: 0,
      percentage: 0,
      entries: [],
      selectedAmount: 200,
      customAmount: 0,
    }),

  setDailyGoalMl: (goal: number) => {
    const state = get();
    const newPct = Math.min(100, Math.round((state.consumedMl / goal) * 100));
    set({ dailyGoalMl: goal, percentage: newPct });
    invoke("update_tray_title", { percentage: newPct }).catch(() => {});
  },

  setCupSizeMl: (size: number) => set({ cupSizeMl: size }),
  setUnit: (unit: "ml" | "cups") => set({ unit }),

  hydrateFromDisk: (data) => {
    const state = get();
    const pct = Math.min(100, Math.round((data.consumedMl / state.dailyGoalMl) * 100));
    set({
      entries: data.entries,
      consumedMl: data.consumedMl,
      percentage: pct,
    });
    invoke("update_tray_title", { percentage: pct }).catch(() => {});
  },
}));
