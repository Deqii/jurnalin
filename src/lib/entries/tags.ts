export const MAX_TAGS = 10;

export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, "").trim().toLowerCase();
}

export function normalizeTags(values: readonly string[]): string[] {
  const tags: string[] = [];

  for (const value of values) {
    const tag = normalizeTag(value);
    if (!tag || tags.includes(tag) || tags.length >= MAX_TAGS) continue;
    tags.push(tag);
  }

  return tags;
}

export function addTag(tags: readonly string[], raw: string): string[] {
  const current = normalizeTags(tags);
  const tag = normalizeTag(raw);

  if (!tag || current.includes(tag) || current.length >= MAX_TAGS) {
    return current;
  }

  return [...current, tag];
}
