"use client";

import { useMemo, useRef, useState } from "react";
import { Card, ChevLeftIcon, ChevRightIcon, IconButton } from "@/components/ui";
import {
  formatFullDateKey,
  getMonthCalendar,
  shiftMonthKey,
  WEEKDAY_HEADERS,
  type DateMoodMap,
} from "@/lib/entries/calendar";
import { getMonthMoods } from "@/lib/entries/month-moods";
import { MOOD_OPTIONS, type MoodValue } from "@/lib/mood";
import { cn } from "@/lib/cn";
import styles from "./mood-calendar.module.css";

export interface MoodCalendarProps {
  initialMonth: string;
  initialMoods: DateMoodMap;
  todayKey: string;
  entryDates: string[];
  selectedDate: string | null;
  onSelectDate: (dateKey: string) => void;
}

const MOOD_LABELS: Record<MoodValue, string> = MOOD_OPTIONS.reduce(
  (labels, option) => {
    labels[option.value] = option.label;
    return labels;
  },
  {} as Record<MoodValue, string>,
);

export function MoodCalendar({
  initialMonth,
  initialMoods,
  todayKey,
  entryDates,
  selectedDate,
  onSelectDate,
}: MoodCalendarProps) {
  const [monthKey, setMonthKey] = useState(initialMonth);
  const [moodsByMonth, setMoodsByMonth] = useState<Record<string, DateMoodMap>>(
    { [initialMonth]: initialMoods },
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const calendar = useMemo(() => getMonthCalendar(monthKey), [monthKey]);
  const entryDateSet = useMemo(() => new Set(entryDates), [entryDates]);
  const moods = moodsByMonth[monthKey] ?? {};

  async function changeMonth(delta: number) {
    const nextMonth = shiftMonthKey(monthKey, delta);
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;

    setMonthKey(nextMonth);
    setError(null);

    if (moodsByMonth[nextMonth]) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const result = await getMonthMoods(nextMonth);

      if (requestRef.current !== requestId) return;

      setMoodsByMonth((previous) => ({
        ...previous,
        [nextMonth]: result,
      }));
    } catch (loadError) {
      console.error(
        "[entries] Unable to load month moods:",
        loadError instanceof Error ? loadError.message : loadError,
      );

      if (requestRef.current !== requestId) return;

      setMoodsByMonth((previous) => ({
        ...previous,
        [nextMonth]: {},
      }));
      setError("We could not load moods for this month.");
    } finally {
      if (requestRef.current === requestId) {
        setLoading(false);
      }
    }
  }

  return (
    <Card
      className={styles.card}
      aria-labelledby="mood-calendar-title"
      aria-busy={loading}
    >
      <div className={styles.head}>
        <h2
          className={styles.title}
          id="mood-calendar-title"
          aria-live="polite"
        >
          {calendar.label}
        </h2>
        <div className={styles.nav}>
          <IconButton
            label={`Previous month (${getMonthCalendar(shiftMonthKey(monthKey, -1)).label})`}
            onClick={() => changeMonth(-1)}
          >
            <ChevLeftIcon size={16} />
          </IconButton>
          <IconButton
            label={`Next month (${getMonthCalendar(shiftMonthKey(monthKey, 1)).label})`}
            onClick={() => changeMonth(1)}
          >
            <ChevRightIcon size={16} />
          </IconButton>
        </div>
      </div>

      <table className={styles.calendar} aria-labelledby="mood-calendar-title">
        <thead>
          <tr>
            {WEEKDAY_HEADERS.map((day) => (
              <th key={day.short} scope="col">
                <abbr title={day.full}>{day.short}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendar.weeks.map((week, weekIndex) => (
            <tr key={`${calendar.monthKey}-week-${weekIndex}`}>
              {week.map((cell, dayIndex) => {
                if (!cell) {
                  return (
                    <td
                      key={`empty-${weekIndex}-${dayIndex}`}
                      className={styles.emptyCell}
                    />
                  );
                }

                const mood = moods[cell.dateKey];
                const hasEntry = entryDateSet.has(cell.dateKey);
                const isToday = cell.dateKey === todayKey;
                const isSelected = selectedDate === cell.dateKey;
                const description = `${formatFullDateKey(cell.dateKey)}${
                  mood !== undefined ? `, mood ${MOOD_LABELS[mood]}` : ""
                }${isToday ? ", today" : ""}`;

                const content = (
                  <>
                    <span className={styles.dayNumber} aria-hidden="true">
                      {cell.dayNumber}
                    </span>
                    {mood !== undefined ? (
                      <span className={styles.dots} aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <span
                            key={dot}
                            className={cn(
                              styles.dot,
                              dot <= mood && styles.dotOn,
                            )}
                          />
                        ))}
                      </span>
                    ) : null}
                    <span className={styles.srOnly}>{description}</span>
                  </>
                );

                return (
                  <td
                    key={cell.dateKey}
                    className={cn(
                      styles.cell,
                      hasEntry && styles.hasEntry,
                      isToday && styles.today,
                      isSelected && styles.selected,
                    )}
                    aria-current={isToday ? "date" : undefined}
                  >
                    {hasEntry ? (
                      <button
                        type="button"
                        className={styles.cellButton}
                        onClick={() => onSelectDate(cell.dateKey)}
                        aria-pressed={isSelected}
                      >
                        {content}
                      </button>
                    ) : (
                      content
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {error ? (
        <p className={styles.error} role="status">
          {error}
        </p>
      ) : null}

      <p className={styles.note}>
        Filled dots show that day&apos;s mood, from 1 (Heavy / Rough) to 5
        (Happy). The orange frame marks today. Select a tinted day to filter
        entries.
      </p>
    </Card>
  );
}
