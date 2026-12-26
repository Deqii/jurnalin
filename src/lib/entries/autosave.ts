import type { EntryDraft } from "./draft";

export const AUTOSAVE_DEBOUNCE_MS = 600;
export const AUTOSAVE_RETRY_MS = 3000;

export type SaveState = "idle" | "saving" | "saved" | "offline" | "error" | "restored";

export interface SaveStatus {
  state: SaveState;
  savedAt?: string;
  storageAvailable: boolean;
}

interface RestoreContext {
  entryId?: string;
  updatedAt?: string;
}

function formatSavedTime(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function formatSaveStatus(status: SaveStatus): string {
  let label: string;

  switch (status.state) {
    case "saving":
      label = "Saving…";
      break;
    case "saved": {
      const time = status.savedAt ? formatSavedTime(status.savedAt) : null;
      label = time ? `Saved at ${time}` : "Saved";
      break;
    }
    case "offline":
      label = "Offline, saved locally";
      break;
    case "error":
      label = "Save failed, retrying";
      break;
    case "restored":
      label = "Draft restored";
      break;
    default:
      label = "Draft saved automatically";
  }

  if (status.storageAvailable) return label;

  if (status.state === "offline") return "Offline, local backup unavailable";
  if (status.state === "idle") return "Local backup unavailable";
  return `${label} · Local backup unavailable`;
}

export function shouldRestoreDraft(
  draft: EntryDraft | null,
  context: RestoreContext,
): draft is EntryDraft {
  if (!draft) return false;

  if (!context.entryId) {
    return draft.mode !== "edit";
  }

  if (draft.entryId !== context.entryId) return false;

  const draftTime = Date.parse(draft.updatedAt);
  const serverTime = context.updatedAt ? Date.parse(context.updatedAt) : NaN;

  if (
    !Number.isNaN(draftTime) &&
    !Number.isNaN(serverTime) &&
    draftTime <= serverTime
  ) {
    return false;
  }

  return true;
}
