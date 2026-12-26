"use server";

import {
  getMonthRangeFromMonthKey,
  isValidMonthKey,
  type DateMoodMap,
} from "@/lib/entries/calendar";
import { createClient } from "@/lib/supabase/server";

export async function getMonthMoods(monthKey: string): Promise<DateMoodMap> {
  if (!isValidMonthKey(monthKey)) {
    return {};
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    throw new Error(userError?.message ?? "Not signed in");
  }

  const { start, end } = getMonthRangeFromMonthKey(monthKey);
  const { data, error } = await supabase
    .from("entries")
    .select("entry_date, mood")
    .eq("user_id", userData.user.id)
    .gte("entry_date", start)
    .lte("entry_date", end)
    .not("mood", "is", null)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const moods: DateMoodMap = {};

  for (const row of data ?? []) {
    if (row.mood === null) continue;
    if (moods[row.entry_date] === undefined) {
      moods[row.entry_date] = row.mood;
    }
  }

  return moods;
}
