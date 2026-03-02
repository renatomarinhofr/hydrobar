import { useEffect, useState } from "react";
import { load } from "@tauri-apps/plugin-store";
import { WaterEntry } from "../store/useHydrationStore";

export interface DayData {
  dateKey: string;
  entries: WaterEntry[];
  consumedMl: number;
}

export function useHistory(days: number) {
  const [data, setData] = useState<DayData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      setIsLoading(true);
      const store = await load("history.json");
      const result: DayData[] = [];

      for (let i = 0; i < days; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const dateKey = `${year}-${month}-${day}`;

        const dayData = await store.get<{ entries: WaterEntry[]; consumedMl: number }>(dateKey);
        result.push({
          dateKey,
          entries: dayData?.entries ?? [],
          consumedMl: dayData?.consumedMl ?? 0,
        });
      }

      setData(result);
      setIsLoading(false);
    }

    loadHistory();
  }, [days]);

  const totalConsumed = data.reduce((sum, d) => sum + d.consumedMl, 0);

  // Streak: consecutive days (from today going back) where consumedMl > 0
  let streak = 0;
  for (const d of data) {
    if (d.consumedMl > 0) {
      streak++;
    } else {
      break;
    }
  }

  return { data, totalConsumed, streak, isLoading };
}
