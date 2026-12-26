export type MarkdownAction = "bold" | "italic" | "list" | "quote";

export interface MarkdownResult {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

function clampSelection(
  value: string,
  selectionStart: number,
  selectionEnd: number,
) {
  const start = Math.min(Math.max(selectionStart, 0), value.length);
  const end = Math.min(Math.max(selectionEnd, start), value.length);
  return { start, end };
}

function wrapSelection(
  value: string,
  start: number,
  end: number,
  marker: string,
): MarkdownResult {
  const selected = value.slice(start, end);
  const nextValue = `${value.slice(0, start)}${marker}${selected}${marker}${value.slice(end)}`;
  const caret = selected
    ? start + marker.length + selected.length + marker.length
    : start + marker.length;

  return { value: nextValue, selectionStart: caret, selectionEnd: caret };
}

function prefixLines(
  value: string,
  start: number,
  end: number,
  prefix: string,
): MarkdownResult {
  const lineStart = start > 0 ? value.lastIndexOf("\n", start - 1) + 1 : 0;
  const blockEnd = end > start && value[end - 1] === "\n" ? end - 1 : end;
  const block = value.slice(lineStart, blockEnd);
  const prefixed = block
    .split("\n")
    .map((line) => `${prefix}${line}`)
    .join("\n");
  const nextValue = `${value.slice(0, lineStart)}${prefixed}${value.slice(blockEnd)}`;
  const caret = lineStart + prefixed.length;

  return { value: nextValue, selectionStart: caret, selectionEnd: caret };
}

export function applyMarkdownAction(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  action: MarkdownAction,
): MarkdownResult {
  const { start, end } = clampSelection(value, selectionStart, selectionEnd);

  switch (action) {
    case "bold":
      return wrapSelection(value, start, end, "**");
    case "italic":
      return wrapSelection(value, start, end, "_");
    case "list":
      return prefixLines(value, start, end, "- ");
    case "quote":
      return prefixLines(value, start, end, "> ");
  }
}
