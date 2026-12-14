/** Quarterly re-verification window; PROJECT_BRIEF.md lists stale content as a high risk. */
export const STALE_AFTER_DAYS = 90;
const DAY_MS = 86_400_000;

/** ISO date (YYYY-MM-DD) after which a page last checked on `lastVerified` is due a re-check. */
export function recheckByDate(lastVerified, staleAfterDays = STALE_AFTER_DAYS) {
  const iso = lastVerified instanceof Date ? lastVerified.toISOString().slice(0, 10) : String(lastVerified);
  return new Date(Date.parse(`${iso}T00:00:00Z`) + staleAfterDays * DAY_MS).toISOString().slice(0, 10);
}
