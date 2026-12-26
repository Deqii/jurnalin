const editorTimestampFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export interface FormattedEntryTimestamp {
  label: string;
  dateTime: string;
}

export function formatEntryTimestamp(
  value: Date | string,
): FormattedEntryTimestamp {
  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    const fallback = new Date();
    return {
      label: editorTimestampFormatter.format(fallback),
      dateTime: fallback.toISOString(),
    };
  }

  return {
    label: editorTimestampFormatter.format(date),
    dateTime: date.toISOString(),
  };
}
