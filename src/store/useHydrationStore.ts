import { create } from "zustand";

interface HydrationState {
  dailyGoalMl: number;
  consumedMl: number;
  percentage: number;
}

export const useHydrationStore = create<HydrationState>()(() => ({
  dailyGoalMl: 2000,
  consumedMl: 0,
  percentage: 0,
}));
