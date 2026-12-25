import type { MoodValue } from "@/types";

export type { MoodValue };

export interface MoodOption {
  value: MoodValue;
  emoji: string;
  label: string;
}

export const MOOD_OPTIONS: readonly MoodOption[] = [
  { value: 1, emoji: "😞", label: "Heavy / Rough" },
  { value: 2, emoji: "😕", label: "Not great" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Happy" },
];
