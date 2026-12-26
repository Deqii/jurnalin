"use client";

import { useRef, type FormEvent, type KeyboardEvent } from "react";
import type { MoodValue } from "@/types";
import { EditorBar, EDITOR_FORM_ID } from "./editor-bar";
import { EditorSide } from "./editor-side";
import { MarkdownToolbar } from "./markdown-toolbar";
import styles from "./editor-workspace.module.css";

export interface EditorWorkspaceEntry {
  id: string;
  title: string | null;
  body: string;
  mood?: MoodValue | null;
  tags?: string[];
}

export interface EditorWorkspaceProps {
  entry?: EditorWorkspaceEntry | null;
  heading?: string;
  timestampLabel: string;
  timestampDateTime: string;
}

export function EditorWorkspace({
  entry,
  heading = "Write entry",
  timestampLabel,
  timestampDateTime,
}: EditorWorkspaceProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      bodyRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to main content
      </a>

      <EditorBar formId={EDITOR_FORM_ID} />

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
              defaultValue={entry?.title ?? ""}
              placeholder="Title (optional)"
              autoComplete="off"
              onKeyDown={handleTitleKeyDown}
            />

            <MarkdownToolbar bodyRef={bodyRef} />

            <label className={styles.srOnly} htmlFor="entry-body">
              Entry body
            </label>
            <textarea
              id="entry-body"
              name="body"
              ref={bodyRef}
              className={styles.bodyInput}
              rows={14}
              defaultValue={entry?.body ?? ""}
              placeholder="What is on your mind?"
            />
          </section>

          <EditorSide
            defaultMood={entry?.mood ?? null}
            defaultTags={entry?.tags}
          />
        </form>
      </main>
    </>
  );
}
