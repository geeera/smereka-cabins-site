import { expect, it } from 'vitest';
import { cabins } from '../content/cabins';
import { countNights } from '../content/copy';
import { quote, toDateField } from './quote';

const [cabin] = cabins;
const today = '2027-01-04';
const request = { cabin, arrival: '2027-01-07', departure: '2027-01-10', guests: 2 };

it('charges the weekend price for Friday and Saturday nights only', () => {
  expect(quote(request, today)).toEqual({ isValid: true, nights: 3, total: 3_200 + 4_100 * 2 });
});

it('accepts arrival today', () => {
  expect(quote({ ...request, arrival: today, departure: '2027-01-05' }, today)).toMatchObject({ isValid: true, nights: 1 });
});

it('counts calendar nights across the switch to summer time', () => {
  expect(quote({ ...request, arrival: '2027-03-27', departure: '2027-03-29' }, today)).toMatchObject({ nights: 2 });
});

it.each([
  [{ arrival: '' }, 'missingDates'],
  [{ arrival: '2027-01-01' }, 'pastArrival'],
  [{ departure: '2027-01-07' }, 'wrongOrder'],
  [{ departure: '2027-02-20' }, 'tooLong'],
  [{ guests: 3 }, 'tooManyGuests'],
  [{ guests: Number.NaN }, 'tooManyGuests'],
])('rejects %o', (change, error) => {
  expect(quote({ ...request, ...change }, today)).toEqual({ isValid: false, error });
});

it.each([[1, '1 ніч'], [2, '2 ночі'], [5, '5 ночей'], [21, '21 ніч']])('uses the right Ukrainian plural for %d', (count, text) => {
  expect(countNights('uk', count)).toBe(text);
});

it('formats a local date for the date field', () => {
  expect(toDateField(new Date(2027, 2, 5))).toBe('2027-03-05');
});
