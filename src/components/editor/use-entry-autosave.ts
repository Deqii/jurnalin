"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { normalizeTags } from "@/lib/entries/tags";
import type { MoodValue } from "@/types";
import {
  AUTOSAVE_DEBOUNCE_MS,
  AUTOSAVE_RETRY_MS,
  formatSaveStatus,
  shouldRestoreDraft,
  type SaveStatus,
} from "@/lib/entries/autosave";
import {
  clearEntryDraft,
  readEntryDraft,
  writeEntryDraft,
  type EntryDraft,
} from "@/lib/entries/draft";

export interface EntryDraftValues {
  title: string;
  body: string;
  mood: MoodValue | null;
  tags: string[];
}

export interface UseEntryAutosaveOptions {
  userId: string;
  entryId?: string;
  entryDate: string;
  entryUpdatedAt?: string;
  initial: EntryDraftValues;
}

interface PersistEntryInput extends EntryDraftValues {
  entryId?: string;
  userId: string;
  entryDate: string;
}

async function persistEntry(input: PersistEntryInput): Promise<string> {
  const supabase = createClient();
  const record = {
    title: input.title.trim().length > 0 ? input.title : null,
    body: input.body,
    mood: input.mood,
    tags: input.tags,
    entry_date: input.entryDate,
  };

  if (input.entryId) {
    const { data, error } = await supabase
      .from("entries")
      .update(record)
      .eq("id", input.entryId)
      .eq("user_id", input.userId)
      .select("id")
      .single();

    if (error) throw error;
    return data.id;
  }

  const { data, error } = await supabase
    .from("entries")
    .insert({ ...record, user_id: input.userId })
    .select("id")
    .single();

  if (error) throw error;
  return data.id;
}

function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function useEntryAutosave({
  userId,
  entryId,
  entryDate,
  entryUpdatedAt,
  initial,
}: UseEntryAutosaveOptions) {
  const isNewEntry = entryId === undefined;
  const [values, setValues] = useState<EntryDraftValues>(() => ({
    title: initial.title,
    body: initial.body,
    mood: initial.mood,
    tags: normalizeTags(initial.tags),
  }));
  const [status, setStatus] = useState<SaveStatus>({
    state: "idle",
    storageAvailable: true,
  });

  const latestDraftRef = useRef<EntryDraft>({
    entryId,
    mode: isNewEntry ? "new" : "edit",
    title: initial.title,
    body: initial.body,
    mood: initial.mood,
    tags: normalizeTags(initial.tags),
    entry_date: entryDate,
    updatedAt: new Date().toISOString(),
  });
  const entryIdRef = useRef<string | undefined>(entryId);
  const revisionRef = useRef(0);
  const savedRevisionRef = useRef(0);
  const storageAvailableRef = useRef(true);
  const mountedRef = useRef(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef<Promise<string | null> | null>(null);
  const drainSaveRef = useRef<(loopUntilClean?: boolean) => Promise<string | null>>(
    async () => null,
  );
  const scheduleRef = useRef<() => void>(() => {});

  const updateStatus = useCallback(
    (next: { state: SaveStatus["state"]; savedAt?: string }) => {
      if (!mountedRef.current) return;
      setStatus({
        state: next.state,
        savedAt: next.savedAt,
        storageAvailable: storageAvailableRef.current,
      });
    },
    [],
  );

  const markStorageUnavailable = useCallback(() => {
    if (!storageAvailableRef.current) return;
    storageAvailableRef.current = false;
    if (mountedRef.current) {
      setStatus((current) => ({ ...current, storageAvailable: false }));
    }
  }, []);

  const persistLocalDraft = useCallback(
    (draft: EntryDraft) => {
      if (!storageAvailableRef.current) return;
      if (!writeEntryDraft(draft)) markStorageUnavailable();
    },
    [markStorageUnavailable],
  );

  const clearTimers = useCallback(() => {
    if (debounceRef.current !== null) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    if (retryRef.current !== null) {
      clearTimeout(retryRef.current);
      retryRef.current = null;
    }
  }, []);

  const drainSave = useCallback(
    async (loopUntilClean = false): Promise<string | null> => {
      clearTimers();

      if (inFlightRef.current) {
        await inFlightRef.current;
        if (loopUntilClean && revisionRef.current !== savedRevisionRef.current) {
          return drainSaveRef.current(true);
        }
        return entryIdRef.current ?? null;
      }

      const run = async (): Promise<string | null> => {
        let lastId: string | null = entryIdRef.current ?? null;

        do {
          const snapshotRevision = revisionRef.current;
          if (snapshotRevision === savedRevisionRef.current) {
            return lastId;
          }

          if (isOffline()) {
            updateStatus({ state: "offline" });
            return null;
          }

          const snapshot = latestDraftRef.current;
          updateStatus({ state: "saving" });

          try {
            const id = await persistEntry({
              entryId: entryIdRef.current,
              userId,
              title: snapshot.title,
              body: snapshot.body,
              mood: snapshot.mood,
              tags: snapshot.tags,
              entryDate: snapshot.entry_date,
            });

            entryIdRef.current = id;
            lastId = id;
            latestDraftRef.current = { ...latestDraftRef.current, entryId: id };

            if (revisionRef.current === snapshotRevision) {
              savedRevisionRef.current = snapshotRevision;
              if (storageAvailableRef.current) {
                if (!clearEntryDraft()) markStorageUnavailable();
              }
              updateStatus({ state: "saved", savedAt: new Date().toISOString() });
              return id;
            }

            if (loopUntilClean) continue;

            persistLocalDraft(latestDraftRef.current);
            scheduleRef.current();
            return id;
          } catch (error) {
            console.error(
              "[editor] Autosave failed:",
              error instanceof Error ? error.message : error,
            );
            const offline = isOffline();
            updateStatus({ state: offline ? "offline" : "error" });
            if (!offline && retryRef.current === null) {
              retryRef.current = setTimeout(() => {
                retryRef.current = null;
                void drainSaveRef.current(false);
              }, AUTOSAVE_RETRY_MS);
            }
            return null;
          }
        } while (loopUntilClean);

        return lastId;
      };

      const promise = run();
      inFlightRef.current = promise;
      try {
        return await promise;
      } finally {
        inFlightRef.current = null;
      }
    },
    [clearTimers, markStorageUnavailable, persistLocalDraft, updateStatus, userId],
  );

  const scheduleRemoteSave = useCallback(() => {
    if (debounceRef.current !== null) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      debounceRef.current = null;
      void drainSaveRef.current(false);
    }, AUTOSAVE_DEBOUNCE_MS);
  }, []);

  useEffect(() => {
    drainSaveRef.current = drainSave;
  }, [drainSave]);

  useEffect(() => {
    scheduleRef.current = scheduleRemoteSave;
  }, [scheduleRemoteSave]);

  const commitPatch = useCallback(
    (patch: Partial<EntryDraftValues>) => {
      const previous = latestDraftRef.current;
      const nextValues: EntryDraftValues = {
        title: "title" in patch ? (patch.title ?? "") : previous.title,
        body: "body" in patch ? (patch.body ?? "") : previous.body,
        mood: "mood" in patch ? (patch.mood ?? null) : previous.mood,
        tags: "tags" in patch ? normalizeTags(patch.tags ?? []) : previous.tags,
      };
      const draft: EntryDraft = {
        ...previous,
        ...nextValues,
        entryId: entryIdRef.current,
        updatedAt: new Date().toISOString(),
      };

      revisionRef.current += 1;
      latestDraftRef.current = draft;
      setValues(nextValues);
      persistLocalDraft(draft);
      updateStatus({ state: isOffline() ? "offline" : "saving" });
      scheduleRemoteSave();
    },
    [persistLocalDraft, scheduleRemoteSave, updateStatus],
  );

  const setTitle = useCallback(
    (title: string) => commitPatch({ title }),
    [commitPatch],
  );
  const setBody = useCallback(
    (body: string) => commitPatch({ body }),
    [commitPatch],
  );
  const setMood = useCallback(
    (mood: MoodValue | null) => commitPatch({ mood }),
    [commitPatch],
  );
  const setTags = useCallback(
    (tags: string[]) => commitPatch({ tags }),
    [commitPatch],
  );

  const saveNow = useCallback(async (): Promise<string | null> => {
    if (revisionRef.current === savedRevisionRef.current && !entryIdRef.current) {
      revisionRef.current += 1;
    }
    clearTimers();
    return drainSaveRef.current(true);
  }, [clearTimers]);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    const handleOnline = () => {
      if (revisionRef.current !== savedRevisionRef.current) {
        void drainSaveRef.current(true);
      }
    };

    const handleOffline = () => {
      if (revisionRef.current !== savedRevisionRef.current) {
        updateStatus({ state: "offline" });
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    queueMicrotask(() => {
      if (cancelled) return;

      const read = readEntryDraft();
      if (!read.ok) {
        storageAvailableRef.current = false;
        setStatus((current) => ({ ...current, storageAvailable: false }));
        return;
      }

      if (
        !shouldRestoreDraft(read.draft, {
          entryId,
          updatedAt: entryUpdatedAt,
        })
      ) {
        return;
      }

      const draft = read.draft;
      const restoredValues: EntryDraftValues = {
        title: draft.title,
        body: draft.body,
        mood: draft.mood,
        tags: normalizeTags(draft.tags),
      };
      latestDraftRef.current = { ...draft, tags: restoredValues.tags };
      if (draft.entryId) entryIdRef.current = draft.entryId;
      revisionRef.current += 1;
      savedRevisionRef.current = 0;
      setValues(restoredValues);
      setStatus({
        state: "restored",
        storageAvailable: storageAvailableRef.current,
      });
      scheduleRef.current();
    });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearTimers();
    };
  }, [clearTimers, entryId, entryUpdatedAt, updateStatus]);

  return {
    values,
    statusLabel: formatSaveStatus(status),
    setTitle,
    setBody,
    setMood,
    setTags,
    saveNow,
  };
}
