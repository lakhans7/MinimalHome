// 20 short mindful quotes. One is surfaced per day on the lock screen and
// rotates automatically every calendar day.
export const QUOTES: readonly string[] = [
  "Breathe. You are exactly where you need to be.",
  "The present moment is the only place life happens.",
  "Do less, but with full attention.",
  "Stillness is where clarity is born.",
  "You don't have to react to every thought.",
  "Slow is smooth, and smooth is fast.",
  "Let go of what you can't control.",
  "One thing at a time is enough.",
  "Your attention is your most valuable currency.",
  "Peace begins the moment you stop rushing.",
  "Notice the small things; they are the big things.",
  "A calm mind is a clear mind.",
  "Rest is productive too.",
  "What you focus on grows.",
  "Be where your feet are.",
  "Less noise, more signal.",
  "Progress, not perfection.",
  "Silence is an answer too.",
  "Begin again, as many times as you need.",
  "The quieter you become, the more you can hear.",
];

/**
 * Returns the quote for the given day. The index advances by one each calendar
 * day, so the quote changes daily and cycles through the full list.
 */
export function getQuoteOfTheDay(date: Date = new Date()): string {
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  return QUOTES[((dayNumber % QUOTES.length) + QUOTES.length) % QUOTES.length];
}
