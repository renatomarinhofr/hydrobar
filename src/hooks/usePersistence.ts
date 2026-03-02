import { useEffect, useRef, useState } from "react";
import { load, Store } from "@tauri-apps/plugin-store";
import { useHydrationStore, WaterEntry } from "../store/useHydrationStore";
import { useSettingsStore, Settings } from "../store/useSettingsStore";
import { getTodayKey } from "../utils/date";

let settingsStore: Store | null = null;
let historyStore: Store | null = null;

async function getSettingsStore() {
  if (!settingsStore) settingsStore = await load("settings.json");
  return settingsStore;
}

async function getHistoryStore() {
  if (!historyStore) historyStore = await load("history.json");
  return historyStore;
}

export async function saveSettings(settings: Settings) {
  const store = await getSettingsStore();
  await store.set("settings", settings);
}

export async function saveHydrationData(entries: WaterEntry[], consumedMl: number) {
  const store = await getHistoryStore();
  const todayKey = getTodayKey();
  await store.set(todayKey, { entries, consumedMl });
}

export function usePersistence() {
  const [isLoaded, setIsLoaded] = useState(false);
  const midnightTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    async function loadFromDisk() {
      const sStore = await getSettingsStore();
      const hStore = await getHistoryStore();

      const savedSettings = await sStore.get<Settings>("settings");
      if (savedSettings) {
        useSettingsStore.getState().hydrateSettings(savedSettings);
        useHydrationStore.getState().setDailyGoalMl(savedSettings.dailyGoalMl);
        useHydrationStore.getState().setCupSizeMl(savedSettings.cupSizeMl);
        useHydrationStore.getState().setUnit(savedSettings.unit);
      }

      const todayKey = getTodayKey();
      const todayData = await hStore.get<{ entries: WaterEntry[]; consumedMl: number }>(todayKey);
      if (todayData) {
        useHydrationStore.getState().hydrateFromDisk(todayData);
      }

      setIsLoaded(true);
    }

    loadFromDisk();
  }, []);

  // Auto-save on hydration changes
  useEffect(() => {
    const unsub = useHydrationStore.subscribe((state) => {
      saveHydrationData(state.entries, state.consumedMl);
    });
    return unsub;
  }, []);

  // Auto-save on settings changes
  useEffect(() => {
    const unsub = useSettingsStore.subscribe((state) => {
      saveSettings(state.getSettings());
      // Sync relevant settings to hydration store
      useHydrationStore.getState().setDailyGoalMl(state.dailyGoalMl);
      useHydrationStore.getState().setCupSizeMl(state.cupSizeMl);
      useHydrationStore.getState().setUnit(state.unit);
    });
    return unsub;
  }, []);

  // Midnight reset
  useEffect(() => {
    function scheduleMidnightReset() {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const msUntilMidnight = tomorrow.getTime() - now.getTime();

      midnightTimerRef.current = setTimeout(() => {
        useHydrationStore.getState().reset();
        scheduleMidnightReset();
      }, msUntilMidnight);
    }

    scheduleMidnightReset();
    return () => {
      if (midnightTimerRef.current) clearTimeout(midnightTimerRef.current);
    };
  }, []);

  return { isLoaded };
}
