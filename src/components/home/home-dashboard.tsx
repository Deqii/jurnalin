import Image from "next/image";
import Link from "next/link";
import {
  Card,
  EmptyState,
  HistoryIcon,
  SparkleIcon,
  StatChip,
  Tag,
  BookIcon,
  CheckIcon,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { createEntryExcerpt } from "@/lib/entries/excerpt";
import {
  formatEntryDateParts,
  formatMemoryDate,
  type WeekDayInfo,
} from "@/lib/entries/dates";
import { MOOD_OPTIONS } from "@/lib/mood";
import type { MoodValue } from "@/types";
import { MoodCheckIn } from "./mood-checkin";
import styles from "./home.module.css";

export interface HomeWeekDay extends WeekDayInfo {
  hasEntry: boolean;
}

export interface HomeRecentEntry {
  id: string;
  title: string | null;
  body: string;
  mood: MoodValue | null;
  tags: string[];
  entry_date: string;
}

export interface HomeMemoryEntry {
  id: string;
  title: string | null;
  body: string;
  entry_date: string;
}

export interface HomeDashboardProps {
  userId: string;
  displayName: string;
  greeting: string;
  todayKey: string;
  headerDateLabel: string;
  monthlyCount: number;
  streak: number;
  showStreaks: boolean;
  wroteToday: boolean;
  prompt: string;
  weekDays: HomeWeekDay[];
  weekRangeLabel: string;
  recentEntries: HomeRecentEntry[];
  todayEntryId: string | null;
  todayMood: MoodValue | null;
  memoryEntry: HomeMemoryEntry | null;
}

function getWeekDayLabel(day: HomeWeekDay): string {
  if (day.hasEntry) {
    return day.isToday ? "Today: entry written" : "Entry written";
  }
  if (day.isToday) return "Today: no entry yet";
  if (day.isFuture) return "Upcoming day";
  return "No entry";
}

export function HomeDashboard({
  userId,
  displayName,
  greeting,
  todayKey,
  headerDateLabel,
  monthlyCount,
  streak,
  showStreaks,
  wroteToday,
  prompt,
  weekDays,
  weekRangeLabel,
  recentEntries,
  todayEntryId,
  todayMood,
  memoryEntry,
}: HomeDashboardProps) {
  return (
    <>
      <header className={styles.pageHead}>
        <div className={styles.pageHeadText}>
          <p className={styles.metaDate}>
            <time dateTime={todayKey}>{headerDateLabel}</time>
          </p>
          <h1 className={styles.pageTitle}>
            {greeting}, {displayName}{" "}
            <span aria-hidden="true" className={styles.wave}>
              👋
            </span>
          </h1>
        </div>

        <ul className={styles.statChips}>
          {showStreaks ? (
            <li>
              <StatChip
                icon={
                  streak > 0 ? (
                    <span className={styles.streakEmoji}>🔥</span>
                  ) : undefined
                }
              >
                {streak > 0 ? (
                  <span>
                    <strong>{streak}</strong> {streak === 1 ? "day" : "days"} in
                    a row
                  </span>
                ) : (
                  <span>No streak yet</span>
                )}
              </StatChip>
            </li>
          ) : null}
          <li>
            <StatChip icon={<BookIcon size={16} />}>
              <span>
                <strong>{monthlyCount}</strong>{" "}
                {monthlyCount === 1 ? "entry" : "entries"} this month
              </span>
            </StatChip>
          </li>
        </ul>
      </header>

      <div className={styles.homeGrid}>
        <div className={styles.stack}>
          <Card
            className={styles.promptCard}
            aria-labelledby="home-prompt-heading"
          >
            <div className={styles.promptBody}>
              <h2 className={styles.label} id="home-prompt-heading">
                <SparkleIcon size={16} />
                Today&apos;s prompt
              </h2>
              <p className={styles.promptText}>{prompt}</p>
              <div className={styles.promptActions}>
                <Link
                  className={cn(styles.button, styles.buttonPrimary)}
                  href="/editor"
                >
                  Start writing
                </Link>
                <Link
                  className={cn(styles.button, styles.buttonOutline)}
                  href="/editor"
                >
                  Write freely
                </Link>
                <p className={styles.promptStatus}>
                  {wroteToday ? "You wrote today." : "No entry for today yet."}
                </p>
              </div>
            </div>
            <Image
              className={styles.promptArt}
              src="/prompt-notebook.png"
              alt=""
              width={184}
              height={184}
              priority
            />
          </Card>

          <section
            className={styles.stackSm}
            aria-labelledby="home-recent-heading"
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle} id="home-recent-heading">
                Recent entries
              </h2>
              <Link className={styles.link} href="/entries">
                View all
              </Link>
            </div>

            {recentEntries.length > 0 ? (
              <ul className={styles.entryList}>
                {recentEntries.map((entry) => (
                  <li key={entry.id}>
                    <EntryCard entry={entry} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>
                No entries yet. Whenever you&apos;re ready, your first page is
                waiting.
              </EmptyState>
            )}
          </section>
        </div>

        <div className={styles.stack}>
          <Card className={styles.cardTight}>
            <h2 className={styles.cardTitle} id="home-mood-heading">
              How are you feeling right now?
            </h2>
            <MoodCheckIn
              userId={userId}
              entryDate={todayKey}
              entryId={todayEntryId}
              initialMood={todayMood}
            />
          </Card>

          <Card
            className={styles.cardTight}
            aria-labelledby="home-week-heading"
          >
            <div className={styles.sectionHead}>
              <h2 className={styles.cardTitle} id="home-week-heading">
                This week
              </h2>
              <p className={styles.note}>{weekRangeLabel}</p>
            </div>

            <ul className={styles.week}>
              {weekDays.map((day) => (
                <li
                  key={day.dateKey}
                  className={cn(
                    styles.weekDay,
                    day.hasEntry && styles.isDone,
                    day.isToday && styles.isToday,
                    day.isFuture && styles.isFuture,
                  )}
                >
                  <span className={styles.weekName}>{day.weekday}</span>
                  <span
                    className={styles.weekDot}
                    role="img"
                    aria-label={getWeekDayLabel(day)}
                  >
                    {day.hasEntry ? <CheckIcon size={16} /> : null}
                  </span>
                  <span className={styles.weekDate}>{day.dayNumber}</span>
                </li>
              ))}
            </ul>

            {showStreaks ? (
              <p className={styles.note}>
                Streaks are optional and can be turned off in Settings.
              </p>
            ) : null}
          </Card>

          {memoryEntry ? (
            <Card
              className={styles.memoryCard}
              aria-labelledby="home-memory-heading"
            >
              <Image
                className={styles.memoryArt}
                src="/rain-window.png"
                alt="Illustration of a rainy window with a cup of tea on the sill"
                width={312}
                height={120}
              />
              <h2 className={styles.memoryLabel} id="home-memory-heading">
                <HistoryIcon size={16} />A year ago
              </h2>
              <h3 className={styles.memoryTitle}>
                {memoryEntry.title?.trim() || "Untitled entry"}
              </h3>
              <p className={styles.memoryNote}>
                {formatMemoryDate(memoryEntry.entry_date)}
                {createEntryExcerpt(memoryEntry.body)
                  ? `. ${createEntryExcerpt(memoryEntry.body)}`
                  : ""}
              </p>
              <Link
                className={cn(styles.link, styles.memoryLink)}
                href={`/entries/${memoryEntry.id}`}
              >
                Read entry
              </Link>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}

function EntryCard({ entry }: { entry: HomeRecentEntry }) {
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
