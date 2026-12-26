export const ENTRY_PROMPTS = [
  "What small thing made your day feel a little lighter?",
  "What is one thing you want to let go of today?",
  "Who do you want to thank, and why?",
  "What did you learn about yourself this week?",
  "If today had a title, what would it be?",
] as const;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function getDailyPrompt(dateKey: string): string {
  const dayNumber = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / DAY_IN_MS);
  const index =
    ((dayNumber % ENTRY_PROMPTS.length) + ENTRY_PROMPTS.length) %
    ENTRY_PROMPTS.length;

  return ENTRY_PROMPTS[index] ?? ENTRY_PROMPTS[0];
}
