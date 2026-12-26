export function createEntryExcerpt(body: string, maxLength = 160): string {
  const normalized = body.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const trimmed =
    lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;

  return `${trimmed.trimEnd()}…`;
}
