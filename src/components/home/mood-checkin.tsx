"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MoodPicker } from "@/components/ui";
import { MOOD_OPTIONS, type MoodValue } from "@/lib/mood";
import { createClient } from "@/lib/supabase/client";
import styles from "./home.module.css";

export interface MoodCheckInProps {
  userId: string;
  entryDate: string;
  entryId: string | null;
  initialMood: MoodValue | null;
}

export function MoodCheckIn({
  userId,
  entryDate,
  entryId,
  initialMood,
}: MoodCheckInProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<MoodValue | null>(initialMood);
  const [status, setStatus] = useState(
    initialMood
      ? "Mood saved for today's entry."
      : "Pick how you feel — it saves with today's entry.",
  );
  const [saving, setSaving] = useState(false);
  const entryIdRef = useRef(entryId);
  const requestRef = useRef(0);

  async function handleChange(next: MoodValue) {
    const previous = selected;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;

    setSelected(next);
    setSaving(true);
    setStatus("Saving your mood…");

    try {
      const supabase = createClient();
      let savedId = entryIdRef.current;

      if (savedId) {
        const { data, error } = await supabase
          .from("entries")
          .update({ mood: next })
          .eq("id", savedId)
          .eq("user_id", userId)
          .select("id")
          .single();

        if (error) throw error;
        savedId = data.id;
      } else {
        const { data, error } = await supabase
          .from("entries")
          .insert({
            user_id: userId,
            entry_date: entryDate,
            title: null,
            mood: next,
          })
          .select("id")
          .single();

        if (error) throw error;
        savedId = data.id;
      }

      if (requestRef.current !== requestId) return;

      entryIdRef.current = savedId;
      const option = MOOD_OPTIONS.find((item) => item.value === next);
      setStatus(
        option
          ? `Mood saved for today: ${option.label}.`
          : "Mood saved for today.",
      );
      router.refresh();
    } catch (error) {
      console.error(
        "[home] Unable to save mood:",
        error instanceof Error ? error.message : error,
      );

      if (requestRef.current !== requestId) return;

      setSelected(previous);
      setStatus("We could not save your mood right now. Please try again.");
    } finally {
      if (requestRef.current === requestId) {
        setSaving(false);
      }
    }
  }

  return (
    <div className={styles.moodCheckIn}>
      <MoodPicker
        name="today-mood"
        variant="grid"
        value={selected}
        onChange={handleChange}
        disabled={saving}
        aria-labelledby="home-mood-heading"
      />
      <p className={styles.moodStatus} role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
