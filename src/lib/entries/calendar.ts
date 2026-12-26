import type { MoodValue } from "@/types";

const MONTH_KEY_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

const monthLabelFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  timeZone: "UTC",
});

const fullDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export const WEEKDAY_HEADERS = [
  { short: "Mon", full: "Monday" },
  { short: "Tue", full: "Tuesday" },
  { short: "Wed", full: "Wednesday" },
  { short: "Thu", full: "Thursday" },
  { short: "Fri", full: "Friday" },
  { short: "Sat", full: "Saturday" },
  { short: "Sun", full: "Sunday" },
] as const;

export interface CalendarDayCell {
  dateKey: string;
  dayNumber: number;
  weekdayIndex: number;
}

export type CalendarWeek = (CalendarDayCell | null)[];

export interface MonthCalendar {
  monthKey: string;
  year: number;
  monthIndex: number;
  label: string;
  weeks: CalendarWeek[];
}

export type DateMoodMap = Record<string, MoodValue>;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function isValidMonthKey(value: string): boolean {
  return MONTH_KEY_PATTERN.test(value);
}

export function getMonthKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function parseMonthKey(monthKey: string): {
  year: number;
  monthIndex: number;
} {
  const match = MONTH_KEY_PATTERN.exec(monthKey);

  if (!match) {
    throw new Error(`Invalid month key: ${monthKey}`);
  }

  return {
    year: Number(match[1]),
    monthIndex: Number(match[2]) - 1,
  };
}

function formatMonthKey(year: number, monthIndex: number): string {
  const normalized = new Date(Date.UTC(year, monthIndex, 1));
  return `${normalized.getUTCFullYear()}-${pad(normalized.getUTCMonth() + 1)}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  return formatMonthKey(year, monthIndex + delta);
}

export function getMonthRangeFromMonthKey(monthKey: string): {
  start: string;
  end: string;
} {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const normalized = formatMonthKey(year, monthIndex);
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  return {
    start: `${normalized}-01`,
    end: `${normalized}-${pad(daysInMonth)}`,
  };
}

export function getMonthCalendar(monthKey: string): MonthCalendar {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const normalized = formatMonthKey(year, monthIndex);
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const offsetFromMonday = (firstDay.getUTCDay() + 6) % 7;

  const cells: (CalendarDayCell | null)[] = Array.from(
    { length: offsetFromMonday },
    () => null,
  );

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(Date.UTC(year, monthIndex, day));
    cells.push({
      dateKey: `${normalized}-${pad(day)}`,
      dayNumber: day,
      weekdayIndex: (date.getUTCDay() + 6) % 7,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks: CalendarWeek[] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return {
    monthKey: normalized,
    year,
    monthIndex,
    label: `${monthLabelFormatter.format(firstDay)} ${year}`,
    weeks,
  };
}

export function formatFullDateKey(dateKey: string): string {
  return fullDateFormatter.format(new Date(`${dateKey}T00:00:00Z`));
}
