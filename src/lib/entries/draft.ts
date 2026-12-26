import { normalizeTags } from "./tags";
import type { MoodValue } from "@/types";

export const ENTRY_DRAFT_STORAGE_KEY = "lembar:draft";

export type DraftMode = "new" | "edit";

export interface EntryDraft {
  entryId?: string;
  mode?: DraftMode;
  title: string;
  body: string;
  mood: MoodValue | null;
  tags: string[];
  entry_date: string;
  updatedAt: string;
}

export interface EntryDraftReadResult {
  ok: boolean;
  draft: EntryDraft | null;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function normalizeMood(value: unknown): MoodValue | null {
  if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5) {
    return value as MoodValue;
  }
  return null;
}

export function parseEntryDraft(raw: string | null): EntryDraft | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const record = parsed as Record<string, unknown>;
    if (
      typeof record.title !== "string" ||
      typeof record.body !== "string" ||
      typeof record.entry_date !== "string" ||
      typeof record.updatedAt !== "string"
    ) {
      return null;
    }

    const tags = Array.isArray(record.tags)
      ? normalizeTags(
          record.tags.filter((tag): tag is string => typeof tag === "string"),
        )
      : [];

    const entryId =
      typeof record.entryId === "string" && record.entryId.length > 0
        ? record.entryId
        : undefined;

    const mode =
      record.mode === "new" || record.mode === "edit" ? record.mode : undefined;

    return {
      entryId,
      mode,
      title: record.title,
      body: record.body,
      mood: normalizeMood(record.mood),
      tags,
      entry_date: record.entry_date,
      updatedAt: record.updatedAt,
    };
  } catch {
    return null;
  }
}

export function readEntryDraft(): EntryDraftReadResult {
  const storage = getStorage();
  if (!storage) return { ok: false, draft: null };

  try {
    return { ok: true, draft: parseEntryDraft(storage.getItem(ENTRY_DRAFT_STORAGE_KEY)) };
  } catch {
    return { ok: false, draft: null };
  }
}

export function writeEntryDraft(draft: EntryDraft): boolean {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.setItem(ENTRY_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearEntryDraft(): boolean {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.removeItem(ENTRY_DRAFT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
