import type { Lang } from '../i18n/config';

/** Collection dates are UTC midnight: format in UTC so no timezone shifts the month. */
export function formatMonthYear(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    date,
  );
}

/** ISO year-month (YYYY-MM), valid as a `<time datetime>` value. */
export function toIsoMonth(date: Date): string {
  return date.toISOString().slice(0, 7);
}
