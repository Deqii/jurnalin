import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  EntriesArchive,
  EntriesFallback,
  type EntriesArchiveEntry,
} from "@/components/entries";
import type { DateMoodMap } from "@/lib/entries/calendar";
import { getMonthKey } from "@/lib/entries/calendar";
import { isValidDateKey, getDateKey } from "@/lib/entries/dates";
import { getMonthMoods } from "@/lib/entries/month-moods";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Entries · Lembar",
};

interface EntriesPageProps {
  searchParams: Promise<{ date?: string | string[] | undefined }>;
}

export default function EntriesPage({ searchParams }: EntriesPageProps) {
  return (
    <Suspense fallback={<EntriesFallback />}>
      <EntriesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function EntriesContent({ searchParams }: EntriesPageProps) {
  const params = await searchParams;
  const rawDate = Array.isArray(params.date) ? params.date[0] : params.date;
  const initialDate: string | null =
    rawDate && isValidDateKey(rawDate) ? rawDate : null;

  let userId: string | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      console.error("[entries] Unable to verify session:", error.message);
    }

    userId = data.user?.id ?? null;
  } catch (error) {
    console.error(
      "[entries] Unable to verify session:",
      error instanceof Error ? error.message : error,
    );
  }

  if (!userId) {
    redirect("/login");
  }

  let entries: EntriesArchiveEntry[] = [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("entries")
      .select("id, title, body, mood, tags, entry_date")
      .eq("user_id", userId)
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[entries] Unable to load entries:", error.message);
    } else {
      entries = (data ?? []).map((entry) => ({
        id: entry.id,
        title: entry.title,
        body: entry.body,
        mood: entry.mood,
        tags: entry.tags ?? [],
        entry_date: entry.entry_date,
      }));
    }
  } catch (error) {
    console.error(
      "[entries] Unable to load entries:",
      error instanceof Error ? error.message : error,
    );
  }

  const todayKey = getDateKey();
  const initialMonth = getMonthKey(initialDate ?? todayKey);
  let initialMonthMoods: DateMoodMap = {};

  try {
    initialMonthMoods = await getMonthMoods(initialMonth);
  } catch (error) {
    console.error(
      "[entries] Unable to load month moods:",
      error instanceof Error ? error.message : error,
    );
  }

  return (
    <EntriesArchive
      entries={entries}
      initialDate={initialDate}
      todayKey={todayKey}
      initialMonth={initialMonth}
      initialMonthMoods={initialMonthMoods}
    />
  );
}
