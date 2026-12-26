"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import {
  Card,
  Input,
  LinkButton,
  MoodPicker,
  SmileIcon,
  SparkleIcon,
  Tag,
  TagIcon,
} from "@/components/ui";
import { ENTRY_PROMPTS } from "@/lib/entries/prompts";
import { addTag, MAX_TAGS, normalizeTags } from "@/lib/entries/tags";
import type { MoodValue } from "@/types";
import styles from "./editor-side.module.css";

export interface EditorSideProps {
  defaultMood?: MoodValue | null;
  defaultTags?: readonly string[];
}

export function EditorSide({
  defaultMood = null,
  defaultTags,
}: EditorSideProps) {
  return (
    <aside className={styles.side} aria-label="Entry settings">
      <MoodCard defaultMood={defaultMood} />
      <TagsCard defaultTags={defaultTags} />
      <PromptCard />
    </aside>
  );
}

function MoodCard({ defaultMood }: { defaultMood: MoodValue | null }) {
  return (
    <Card
      role="region"
      aria-labelledby="mood-heading"
      className={styles.sideCard}
    >
      <h2 id="mood-heading" className={styles.cardTitle}>
        <SmileIcon size={18} />
        Mood
      </h2>
      <MoodPicker
        name="mood"
        variant="list"
        defaultValue={defaultMood}
        aria-labelledby="mood-heading"
      />
    </Card>
  );
}

function TagsCard({ defaultTags }: { defaultTags?: readonly string[] }) {
  const [tags, setTags] = useState<string[]>(() =>
    normalizeTags(defaultTags ?? []),
  );
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function commitTag(raw: string) {
    setTags((current) => addTag(current, raw));
    setDraft("");
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setDraft(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commitTag(draft);
    } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      event.preventDefault();
      setTags((current) => current.slice(0, -1));
    }
  }

  function handleRemove(tag: string) {
    setTags((current) => current.filter((item) => item !== tag));
    inputRef.current?.focus();
  }

  return (
    <Card
      role="region"
      aria-labelledby="tags-heading"
      className={styles.sideCard}
    >
      <h2 id="tags-heading" className={styles.cardTitle}>
        <TagIcon size={18} />
        Tags
      </h2>
      <input type="hidden" name="tags" value={tags.join(",")} />
      <ul className={styles.tagList} aria-label="Attached tags">
        {tags.map((tag) => (
          <li key={tag}>
            <Tag
              removable
              removeLabel={`Remove tag ${tag}`}
              onRemove={() => handleRemove(tag)}
            >
              {tag}
            </Tag>
          </li>
        ))}
      </ul>
      <label className={styles.srOnly} htmlFor="tag-input">
        Add tag
      </label>
      <Input
        id="tag-input"
        ref={inputRef}
        type="text"
        value={draft}
        placeholder="Add a tag, then press Enter"
        autoComplete="off"
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-describedby="tag-input-hint"
      />
      <p id="tag-input-hint" className={styles.srOnly}>
        Press Enter or comma to add a tag, or Backspace to remove the last tag.
        Up to {MAX_TAGS} tags.
      </p>
    </Card>
  );
}

function PromptCard() {
  const [promptIndex, setPromptIndex] = useState(0);
  const prompt = ENTRY_PROMPTS[promptIndex] ?? ENTRY_PROMPTS[0];

  function showNextPrompt() {
    setPromptIndex((current) => (current + 1) % ENTRY_PROMPTS.length);
  }

  return (
    <Card
      role="region"
      aria-labelledby="prompt-heading"
      className={styles.sideCard}
    >
      <div className={styles.promptHead}>
        <h2 id="prompt-heading" className={styles.promptLabel}>
          <SparkleIcon size={16} />
          Today&apos;s prompt
        </h2>
        <Image
          className={styles.promptArt}
          src="/prompt-notebook.png"
          alt=""
          width={56}
          height={56}
        />
      </div>
      <p className={styles.promptText} aria-live="polite">
        {prompt}
      </p>
      <LinkButton type="button" onClick={showNextPrompt}>
        Change prompt
      </LinkButton>
    </Card>
  );
}
