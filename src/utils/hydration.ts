export function formatMl(ml: number): string {
  if (ml >= 1000) {
    const liters = ml / 1000;
    return liters % 1 === 0 ? `${liters}L` : `${liters.toFixed(1)}L`;
  }
  return `${Math.round(ml)}ml`;
}

export function mlToCups(ml: number, cupSizeMl: number): number {
  return Math.round((ml / cupSizeMl) * 10) / 10;
}

export function cupsToMl(cups: number, cupSizeMl: number): number {
  return Math.round(cups * cupSizeMl);
}

export type HydrationStatus = "on-track" | "behind" | "goal-met";

export function getHydrationStatus(
  consumedMl: number,
  dailyGoalMl: number,
  currentHour: number,
  activeHoursStart: number,
  activeHoursEnd: number,
): HydrationStatus {
  if (consumedMl >= dailyGoalMl) return "goal-met";

  const totalActiveHours = activeHoursEnd - activeHoursStart;
  if (totalActiveHours <= 0) return "on-track";

  const hoursElapsed = Math.max(0, Math.min(currentHour - activeHoursStart, totalActiveHours));
  const expectedPct = hoursElapsed / totalActiveHours;
  const expectedMl = expectedPct * dailyGoalMl;

  return consumedMl >= expectedMl * 0.8 ? "on-track" : "behind";
}
