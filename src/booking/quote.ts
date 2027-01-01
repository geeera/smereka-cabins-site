import type { Cabin } from '../content/cabins';

const DAY = 86_400_000;
export const MAX_NIGHTS = 21;

export interface BookingRequest {
  readonly cabin: Cabin;
  /** Dates as YYYY-MM-DD, the format of a native date field. */
  readonly arrival: string;
  readonly departure: string;
  readonly guests: number;
}

export type QuoteError = 'missingDates' | 'pastArrival' | 'wrongOrder' | 'tooLong' | 'tooManyGuests';

export type Quote =
  | { readonly isValid: true; readonly nights: number; readonly total: number }
  | { readonly isValid: false; readonly error: QuoteError };

const parseDate = (value: string): number => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00Z`) : Number.NaN);

/** Friday and Saturday nights cost more. */
const isWeekendNight = (date: number): boolean => [5, 6].includes(new Date(date).getUTCDay());

export function quote({ cabin, arrival, departure, guests }: BookingRequest, today: string): Quote {
  const from = parseDate(arrival);
  const to = parseDate(departure);
  const fail = (error: QuoteError): Quote => ({ isValid: false, error });
  if (Number.isNaN(from) || Number.isNaN(to)) return fail('missingDates');
  if (from < parseDate(today)) return fail('pastArrival');
  if (to <= from) return fail('wrongOrder');
  const nights = (to - from) / DAY;
  if (nights > MAX_NIGHTS) return fail('tooLong');
  if (!Number.isInteger(guests) || guests < 1 || guests > cabin.sleeps) return fail('tooManyGuests');

  let total = 0;
  for (let night = from; night < to; night += DAY) total += isWeekendNight(night) ? cabin.weekendPrice : cabin.weekdayPrice;
  return { isValid: true, nights, total };
}

export const toDateField = (date: Date): string =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
