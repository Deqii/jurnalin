"use client";

import { useRouter } from "next/navigation";
import { useRef, type FormEvent, type KeyboardEvent } from "react";
import type { MoodValue } from "@/types";
import { EditorBar, EDITOR_FORM_ID } from "./editor-bar";
import { EditorSide } from "./editor-side";
import { MarkdownToolbar } from "./markdown-toolbar";
import { useEntryAutosave } from "./use-entry-autosave";
import styles from "./editor-workspace.module.css";

export interface EditorWorkspaceEntry {
  id: string;
  title: string | null;
  body: string;
  mood?: MoodValue | null;
  tags?: string[];
  entry_date?: string;
  updatedAt?: string;
}

export interface EditorWorkspaceProps {
  entry?: EditorWorkspaceEntry | null;
  heading?: string;
  timestampLabel: string;
  timestampDateTime: string;
  userId: string;
  entryDate: string;
}

export function EditorWorkspace({
  entry,
  heading = "Write entry",
  timestampLabel,
  timestampDateTime,
  userId,
  entryDate,
}: EditorWorkspaceProps) {
  const router = useRouter();
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const submittingRef = useRef(false);

  const {
    values,
    statusLabel,
    setTitle,
    setBody,
    setMood,
    setTags,
    saveNow,
  } = useEntryAutosave({
    userId,
    entryId: entry?.id,
    entryDate: entry?.entry_date ?? entryDate,
    entryUpdatedAt: entry?.updatedAt,
    initial: {
      title: entry?.title ?? "",
      body: entry?.body ?? "",
      mood: entry?.mood ?? null,
      tags: entry?.tags ?? [],
    },
  });

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      bodyRef.current?.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;

    try {
      const id = await saveNow();
      if (id) router.push(`/entries/${id}`);
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to main content
      </a>

      <EditorBar formId={EDITOR_FORM_ID} statusLabel={statusLabel} />

      <main id="main" tabIndex={-1}>
        <h1 className={styles.srOnly}>{heading}</h1>

        <form
          id={EDITOR_FORM_ID}
          className={styles.layout}
          onSubmit={handleSubmit}
        >
          <section className={styles.paper} aria-label="Writing">
            <p className={styles.metaDate}>
              <time dateTime={timestampDateTime}>{timestampLabel}</time>
            </p>

            <label className={styles.srOnly} htmlFor="entry-title">
              Entry title
            </label>
            <input
              id="entry-title"
              name="title"
              className={styles.titleInput}
              type="text"
              value={values.title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Title (optional)"
              autoComplete="off"
              onKeyDown={handleTitleKeyDown}
            />

            <MarkdownToolbar
              bodyRef={bodyRef}
              value={values.body}
              onValueChange={setBody}
            />

            <label className={styles.srOnly} htmlFor="entry-body">
              Entry body
            </label>
            <textarea
              id="entry-body"
              name="body"
              ref={bodyRef}
              className={styles.bodyInput}
              rows={14}
              value={values.body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="What is on your mind?"
            />
          </section>

          <EditorSide
            mood={values.mood}
            tags={values.tags}
            onMoodChange={setMood}
            onTagsChange={setTags}
          />
        </form>
      </main>
    </>
  );
}
