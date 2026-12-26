import { addDays } from "./dates";

export function calculateStreak(
  entryDates: readonly string[],
  todayKey: string,
): number {
  const uniqueDates = new Set(entryDates.filter((date) => date.length > 0));
  if (uniqueDates.size === 0) return 0;

  let cursor = uniqueDates.has(todayKey) ? todayKey : addDays(todayKey, -1);
  if (!uniqueDates.has(cursor)) return 0;

  let streak = 0;

  while (uniqueDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}
