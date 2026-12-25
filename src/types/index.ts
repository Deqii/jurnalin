export const THEME_OPTIONS = ["system", "light", "dark"] as const;

export type Theme = (typeof THEME_OPTIONS)[number];

export type ThemeOption = Theme;

export type MoodValue = 1 | 2 | 3 | 4 | 5;

export interface Profile {
  id: string;
  display_name: string | null;
  theme: Theme;
  show_streaks: boolean;
  created_at: string;
}

export interface Entry {
  id: string;
  user_id: string;
  title: string | null;
  body: string;
  mood: MoodValue | null;
  tags: string[];
  entry_date: string;
  created_at: string;
  updated_at: string;
}

export type ProfileInsert = Omit<Profile, "created_at"> & {
  created_at?: string;
};

export type ProfileUpdate = Partial<Omit<Profile, "id">>;

export type EntryInsert = Omit<
  Entry,
  "id" | "body" | "tags" | "created_at" | "updated_at"
> & {
  id?: string;
  body?: string;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
};

export type EntryUpdate = Partial<Omit<Entry, "id" | "user_id">>;
