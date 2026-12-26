"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Button,
  EmptyState,
  Input,
  SearchIcon,
  Select,
  Tag,
  XIcon,
} from "@/components/ui";
import type { DateMoodMap } from "@/lib/entries/calendar";
import { formatEntryDateParts, formatShortDate } from "@/lib/entries/dates";
import { createEntryExcerpt } from "@/lib/entries/excerpt";
import { normalizeTag } from "@/lib/entries/tags";
import { MOOD_OPTIONS, type MoodValue } from "@/lib/mood";
import { MoodCalendar } from "./mood-calendar";
import styles from "./entries.module.css";

export interface EntriesArchiveEntry {
  id: string;
  title: string | null;
  body: string;
  mood: MoodValue | null;
  tags: string[];
  entry_date: string;
}

export interface EntriesArchiveProps {
  entries: EntriesArchiveEntry[];
  initialDate: string | null;
  todayKey: string;
  initialMonth: string;
  initialMonthMoods: DateMoodMap;
}

export function EntriesArchive({
  entries,
  initialDate,
  todayKey,
  initialMonth,
  initialMonthMoods,
}: EntriesArchiveProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [moodFilter, setMoodFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<string | null>(initialDate);
  const [syncedInitialDate, setSyncedInitialDate] = useState(initialDate);

  if (initialDate !== syncedInitialDate) {
    setSyncedInitialDate(initialDate);
    setDateFilter(initialDate);
  }

  const tagOptions = useMemo(() => {
    const seen = new Set<string>();

    for (const entry of entries) {
      for (const rawTag of entry.tags) {
        const tag = normalizeTag(rawTag);
        if (tag) seen.add(tag);
      }
    }

    return Array.from(seen).sort((left, right) => left.localeCompare(right));
  }, [entries]);

  const normalizedQuery = query.trim().toLowerCase();
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    moodFilter.length > 0 ||
    tagFilter.length > 0 ||
    dateFilter !== null;

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (dateFilter && entry.entry_date !== dateFilter) return false;

      if (moodFilter && String(entry.mood ?? "") !== moodFilter) return false;

      if (
        tagFilter &&
        !entry.tags.some((tag) => normalizeTag(tag) === tagFilter)
      ) {
        return false;
      }

      if (normalizedQuery) {
        const searchable = [entry.title ?? "", entry.body, ...entry.tags]
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(normalizedQuery)) return false;
      }

      return true;
    });
  }, [dateFilter, entries, moodFilter, normalizedQuery, tagFilter]);

  const entryDates = useMemo(
    () => entries.map((entry) => entry.entry_date),
    [entries],
  );

  const totalCount = entries.length;
  const resultCount = filteredEntries.length;
  const resultStatus = hasActiveFilters
    ? `${resultCount} of ${totalCount} ${totalCount === 1 ? "entry" : "entries"} match your filters.`
    : `${totalCount} ${totalCount === 1 ? "entry" : "entries"} in your journal.`;

  function clearDateFilter() {
    setDateFilter(null);
    router.replace("/entries", { scroll: false });
  }

  function handleCalendarSelect(dateKey: string) {
    if (dateFilter === dateKey) {
      clearDateFilter();
      return;
    }

    setDateFilter(dateKey);
    router.replace(`/entries?date=${dateKey}`, { scroll: false });
  }

  function clearAllFilters() {
    setQuery("");
    setMoodFilter("");
    setTagFilter("");
    setDateFilter(null);
    if (initialDate) {
      router.replace("/entries", { scroll: false });
    }
  }

  return (
    <>
      <header className={styles.pageHead}>
        <div className={styles.pageHeadText}>
          <h1 className={styles.pageTitle}>Entries</h1>
          <p className={styles.pageCount}>
            {totalCount} {totalCount === 1 ? "entry" : "entries"} written
          </p>
        </div>
        <Image
          className={styles.shelfArt}
          src="/shelf.png"
          alt=""
          width={176}
          height={104}
          priority
        />
      </header>

      <div className={styles.filters} role="search" aria-label="Filter entries">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search entries, notes, tags…"
          aria-label="Search entries by keyword"
          leadingIcon={<SearchIcon size={18} />}
          wrapperClassName={styles.searchField}
        />

        <Select
          className={styles.select}
          value={moodFilter}
          onChange={(event) => setMoodFilter(event.target.value)}
          aria-label="Filter by mood"
        >
          <option value="">All moods</option>
          {MOOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.emoji} {option.label}
            </option>
          ))}
        </Select>

        <Select
          className={styles.select}
          value={tagFilter}
          onChange={(event) => setTagFilter(event.target.value)}
          aria-label="Filter by tag"
        >
          <option value="">All tags</option>
          {tagOptions.map((tag) => (
            <option key={tag} value={tag}>
              #{tag}
            </option>
          ))}
        </Select>

        {dateFilter ? (
          <span className={styles.dateChip}>
            <span>{formatShortDate(dateFilter)}</span>
            <button
              type="button"
              className={styles.dateChipClear}
              onClick={clearDateFilter}
              aria-label={`Clear date filter ${formatShortDate(dateFilter)}`}
            >
              <XIcon size={14} />
            </button>
          </span>
        ) : null}

        <p className={styles.srOnly} role="status" aria-live="polite">
          {resultStatus}
        </p>
      </div>

      <div className={styles.layout}>
        <section
          className={styles.results}
          aria-labelledby="entries-results-heading"
        >
          <div className={styles.resultsHead}>
            <h2 className={styles.sectionTitle} id="entries-results-heading">
              {dateFilter
                ? `Entries on ${formatShortDate(dateFilter)}`
                : hasActiveFilters
                  ? "Filtered entries"
                  : "All entries"}
            </h2>
          </div>

          {totalCount === 0 ? (
            <EmptyState className={styles.emptyState}>
              <p className={styles.emptyTitle}>Your journal is still blank</p>
              <p>
                No entries yet. Start writing whenever you&apos;re ready and
                your pages will gather here.
              </p>
            </EmptyState>
          ) : resultCount === 0 ? (
            <EmptyState className={styles.emptyState}>
              <p className={styles.emptyTitle}>
                No entries match these filters
              </p>
              <p>
                Try a different keyword or clear the filters to see your whole
                journal again.
              </p>
              <Button
                variant="outline"
                size="sm"
                className={styles.clearButton}
                onClick={clearAllFilters}
              >
                Clear filters
              </Button>
            </EmptyState>
          ) : (
            <ul className={styles.entryList}>
              {filteredEntries.map((entry) => (
                <li key={entry.id}>
                  <EntryCard entry={entry} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <MoodCalendar
          initialMonth={initialMonth}
          initialMoods={initialMonthMoods}
          todayKey={todayKey}
          entryDates={entryDates}
          selectedDate={dateFilter}
          onSelectDate={handleCalendarSelect}
        />
      </div>
    </>
  );
}

function EntryCard({ entry }: { entry: EntriesArchiveEntry }) {
  const date = formatEntryDateParts(entry.entry_date);
  const excerpt = createEntryExcerpt(entry.body);
  const moodOption =
    entry.mood !== null
      ? MOOD_OPTIONS.find((option) => option.value === entry.mood)
      : undefined;

  return (
    <Link className={styles.entryCard} href={`/entries/${entry.id}`}>
      <time className={styles.entryDate} dateTime={date.dateTime}>
        <span className={styles.entryDay}>{date.dayNumber}</span>
        <span className={styles.entryDow}>{date.weekday}</span>
      </time>
      <div className={styles.entryBody}>
        <h3 className={styles.entryTitle}>
          {entry.title?.trim() || "Untitled entry"}
        </h3>
        {excerpt ? <p className={styles.entrySnippet}>{excerpt}</p> : null}
        {entry.tags.length > 0 || moodOption ? (
          <div className={styles.entryMeta}>
            {entry.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
            {moodOption ? (
              <span className={styles.entryMood}>
                <span className={styles.entryMoodEmoji} aria-hidden="true">
                  {moodOption.emoji}
                </span>
                {moodOption.label}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
