const headerDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const weekdayShortFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
});

const memoryDateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const monthShortFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

const dayNumberFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  timeZone: "UTC",
});

const yearFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function getDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return getDateKey(parseDateKey(value)) === value;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);

  if (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day)
  ) {
    return new Date(Date.UTC(year, month - 1, day));
  }

  return new Date(`${dateKey}T00:00:00Z`);
}

export function addDays(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return getDateKey(date);
}

export function shiftYearKey(dateKey: string, years: number): string {
  const date = parseDateKey(dateKey);
  const year = date.getUTCFullYear() + years;
  const month = date.getUTCMonth();
  const candidate = new Date(Date.UTC(year, month, date.getUTCDate()));

  if (candidate.getUTCMonth() !== month) {
    candidate.setUTCDate(0);
  }

  return getDateKey(candidate);
}

export function getMonthRange(dateKey: string): {
  start: string;
  end: string;
} {
  const date = parseDateKey(dateKey);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  return {
    start: getDateKey(new Date(Date.UTC(year, month, 1))),
    end: getDateKey(new Date(Date.UTC(year, month + 1, 0))),
  };
}

export interface WeekDayInfo {
  dateKey: string;
  weekday: string;
  dayNumber: number;
  isToday: boolean;
  isFuture: boolean;
}

export function getWeekDays(todayKey: string): WeekDayInfo[] {
  const today = parseDateKey(todayKey);
  const offsetFromMonday = (today.getUTCDay() + 6) % 7;
  const mondayKey = addDays(todayKey, -offsetFromMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const dateKey = addDays(mondayKey, index);
    const date = parseDateKey(dateKey);

    return {
      dateKey,
      weekday: weekdayShortFormatter.format(date),
      dayNumber: Number(dayNumberFormatter.format(date)),
      isToday: dateKey === todayKey,
      isFuture: parseDateKey(dateKey).getTime() > today.getTime(),
    };
  });
}

export function formatHeaderDate(dateKey: string): string {
  return headerDateFormatter.format(parseDateKey(dateKey));
}

export function formatMemoryDate(dateKey: string): string {
  return memoryDateFormatter.format(parseDateKey(dateKey));
}

export function formatShortDate(dateKey: string): string {
  return shortDateFormatter.format(parseDateKey(dateKey));
}

export function formatWeekRange(startKey: string, endKey: string): string {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  const startMonth = monthShortFormatter.format(start);
  const endMonth = monthShortFormatter.format(end);
  const startDay = dayNumberFormatter.format(start);
  const endDay = dayNumberFormatter.format(end);
  const startYear = yearFormatter.format(start);
  const endYear = yearFormatter.format(end);

  if (startYear !== endYear) {
    return `${startMonth} ${startDay}, ${startYear} – ${endMonth} ${endDay}, ${endYear}`;
  }

  if (startMonth !== endMonth) {
    return `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${endYear}`;
  }

  return `${startMonth} ${startDay} – ${endDay}, ${endYear}`;
}

export interface EntryDateParts {
  dateTime: string;
  dayNumber: string;
  weekday: string;
}

export function formatEntryDateParts(dateKey: string): EntryDateParts {
  const date = parseDateKey(dateKey);

  return {
    dateTime: dateKey,
    dayNumber: dayNumberFormatter.format(date),
    weekday: weekdayShortFormatter.format(date),
  };
}
