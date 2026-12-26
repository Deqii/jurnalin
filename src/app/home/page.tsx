import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  HomeDashboard,
  HomeFallback,
  type HomeMemoryEntry,
  type HomeRecentEntry,
  type HomeWeekDay,
} from "@/components/home";
import {
  formatHeaderDate,
  formatWeekRange,
  getDateKey,
  getMonthRange,
  getWeekDays,
  shiftYearKey,
} from "@/lib/entries/dates";
import { getDailyPrompt } from "@/lib/entries/prompts";
import { calculateStreak } from "@/lib/entries/streak";
import { createClient } from "@/lib/supabase/server";
import type { MoodValue } from "@/types";

export const metadata: Metadata = {
  title: "Home · Lembar",
};

function getGreeting(date: Date): string {
  const hour = date.getUTCHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  let userId: string | null = null;
  let email: string | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      console.error("[home] Unable to verify session:", error.message);
    }

    userId = data.user?.id ?? null;
    email = data.user?.email ?? null;
  } catch (error) {
    console.error(
      "[home] Unable to verify session:",
      error instanceof Error ? error.message : error,
    );
  }

  if (!userId) {
    redirect("/login");
  }

  const now = new Date();
  const todayKey = getDateKey(now);
  const monthRange = getMonthRange(todayKey);
  const weekDaysBase = getWeekDays(todayKey);
  const weekStart = weekDaysBase[0]?.dateKey ?? todayKey;
  const weekEnd = weekDaysBase[weekDaysBase.length - 1]?.dateKey ?? todayKey;
  const yearAgoKey = shiftYearKey(todayKey, -1);

  let displayName = email?.split("@")[0]?.trim() || "Journal keeper";
  let showStreaks = true;
  let monthlyCount = 0;
  let todayEntryId: string | null = null;
  let todayMood: MoodValue | null = null;
  let recentEntries: HomeRecentEntry[] = [];
  let memoryEntry: HomeMemoryEntry | null = null;
  let weekEntryDates: string[] = [];
  let streakDates: string[] = [];

  try {
    const supabase = await createClient();

    const [
      profileResult,
      monthlyResult,
      todayResult,
      weekResult,
      recentResult,
      memoryResult,
      streakResult,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, show_streaks")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("entries")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("entry_date", monthRange.start)
        .lte("entry_date", monthRange.end),
      supabase
        .from("entries")
        .select("id, mood")
        .eq("user_id", userId)
        .eq("entry_date", todayKey)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("entries")
        .select("entry_date")
        .eq("user_id", userId)
        .gte("entry_date", weekStart)
        .lte("entry_date", weekEnd),
      supabase
        .from("entries")
        .select("id, title, body, mood, tags, entry_date")
        .eq("user_id", userId)
        .order("entry_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(3),
      supabase
        .from("entries")
        .select("id, title, body, entry_date")
        .eq("user_id", userId)
        .eq("entry_date", yearAgoKey)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("entries")
        .select("entry_date")
        .eq("user_id", userId)
        .order("entry_date", { ascending: false })
        .limit(400),
    ]);

    if (profileResult.error) {
      console.error(
        "[home] Unable to load profile:",
        profileResult.error.message,
      );
    } else if (profileResult.data) {
      displayName = profileResult.data.display_name?.trim() || displayName;
      showStreaks = profileResult.data.show_streaks;
    }

    if (monthlyResult.error) {
      console.error(
        "[home] Unable to count monthly entries:",
        monthlyResult.error.message,
      );
    } else {
      monthlyCount = monthlyResult.count ?? 0;
    }

    if (todayResult.error) {
      console.error(
        "[home] Unable to load today's entry:",
        todayResult.error.message,
      );
    } else if (todayResult.data) {
      todayEntryId = todayResult.data.id;
      todayMood = todayResult.data.mood;
    }

    if (weekResult.error) {
      console.error(
        "[home] Unable to load this week:",
        weekResult.error.message,
      );
    } else {
      weekEntryDates = (weekResult.data ?? []).map((entry) => entry.entry_date);
    }

    if (recentResult.error) {
      console.error(
        "[home] Unable to load recent entries:",
        recentResult.error.message,
      );
    } else {
      recentEntries = (recentResult.data ?? []).map((entry) => ({
        id: entry.id,
        title: entry.title,
        body: entry.body,
        mood: entry.mood,
        tags: entry.tags ?? [],
        entry_date: entry.entry_date,
      }));
    }

    if (memoryResult.error) {
      console.error(
        "[home] Unable to load a year ago entry:",
        memoryResult.error.message,
      );
    } else if (memoryResult.data) {
      memoryEntry = {
        id: memoryResult.data.id,
        title: memoryResult.data.title,
        body: memoryResult.data.body,
        entry_date: memoryResult.data.entry_date,
      };
    }

    if (streakResult.error) {
      console.error(
        "[home] Unable to load streak dates:",
        streakResult.error.message,
      );
    } else {
      streakDates = (streakResult.data ?? []).map((entry) => entry.entry_date);
    }
  } catch (error) {
    console.error(
      "[home] Unable to load dashboard:",
      error instanceof Error ? error.message : error,
    );
  }

  const weekEntrySet = new Set(weekEntryDates);
  const weekDays: HomeWeekDay[] = weekDaysBase.map((day) => ({
    ...day,
    hasEntry: weekEntrySet.has(day.dateKey),
  }));
  const streak = showStreaks ? calculateStreak(streakDates, todayKey) : 0;

  return (
    <HomeDashboard
      userId={userId}
      displayName={displayName}
      greeting={getGreeting(now)}
      todayKey={todayKey}
      headerDateLabel={formatHeaderDate(todayKey)}
      monthlyCount={monthlyCount}
      streak={streak}
      showStreaks={showStreaks}
      wroteToday={todayEntryId !== null}
      prompt={getDailyPrompt(todayKey)}
      weekDays={weekDays}
      weekRangeLabel={formatWeekRange(weekStart, weekEnd)}
      recentEntries={recentEntries}
      todayEntryId={todayEntryId}
      todayMood={todayMood}
      memoryEntry={memoryEntry}
    />
  );
}
