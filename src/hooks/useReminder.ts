import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";
import { useHydrationStore } from "../store/useHydrationStore";
import { useSettingsStore } from "../store/useSettingsStore";

export function useReminder() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function init() {
      let permGranted = await isPermissionGranted();
      if (!permGranted) {
        const perm = await requestPermission();
        permGranted = perm === "granted";
      }

      await invoke("start_reminder_loop");
    }

    init();
  }, []);

  // Listen for reminder-fire from Rust
  useEffect(() => {
    const unlisten = listen("reminder-fire", () => {
      sendNotification({
        title: "HydroBar",
        body: "Hora de beber água! 💧",
      });
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  // Listen for drink-now from tray context menu
  useEffect(() => {
    const unlisten = listen("drink-now-from-tray", () => {
      const defaultPortion = useSettingsStore.getState().defaultPortionMl;
      useHydrationStore.getState().addWater(defaultPortion);
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  // Listen for pause from tray context menu
  useEffect(() => {
    const unlisten = listen<number>("pause-reminders-from-tray", (event) => {
      invoke("pause_reminders", { durationMin: event.payload });
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  // Sync settings to Rust whenever they change
  useEffect(() => {
    const unsub = useSettingsStore.subscribe((state) => {
      const startHour = parseInt(state.activeHoursStart.split(":")[0], 10);
      const endHour = parseInt(state.activeHoursEnd.split(":")[0], 10);
      invoke("sync_settings", {
        dailyGoalMl: state.dailyGoalMl,
        defaultPortionMl: state.defaultPortionMl,
        reminderIntervalMin: state.reminderIntervalMin,
        activeHoursStart: startHour,
        activeHoursEnd: endHour,
        soundEnabled: state.soundEnabled,
      });
    });
    return unsub;
  }, []);

  // Sync hydration to Rust whenever it changes
  useEffect(() => {
    const unsub = useHydrationStore.subscribe((state) => {
      invoke("sync_hydration", { consumedMl: state.consumedMl });
    });
    return unsub;
  }, []);
}

export function useReminderCountdown() {
  const reminderIntervalMin = useSettingsStore((s) => s.reminderIntervalMin);
  const [minutesLeft, setMinutesLeft] = useState(reminderIntervalMin);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setMinutesLeft(reminderIntervalMin);
  }, [reminderIntervalMin]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMinutesLeft((prev) => {
        if (prev <= 1) return reminderIntervalMin;
        return prev - 1;
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, [reminderIntervalMin]);

  // Listen for pause events to update UI
  useEffect(() => {
    const unlistenPause = listen<number>("pause-reminders-from-tray", () => {
      setIsPaused(true);
    });
    const unlistenResume = listen("resume-reminders", () => {
      setIsPaused(false);
      setMinutesLeft(reminderIntervalMin);
    });
    return () => {
      unlistenPause.then((fn) => fn());
      unlistenResume.then((fn) => fn());
    };
  }, [reminderIntervalMin]);

  return { minutesLeft, isPaused };
}
