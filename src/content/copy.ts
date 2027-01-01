import type { Locale } from './locale';

export const copy = {
  en: {
    htmlLang: 'en',
    title: 'Smereka, cabins in the Carpathians',
    description: 'Three wooden A-frame cabins above the clouds. A pet project: the place is fictional.',
    notice: 'Pet project. This place is fictional and bookings are not real.',
    otherLanguage: 'Українською',
    navCabins: 'Cabins', navBuild: 'How they are built', navBook: 'Book',
    heroTitle: 'Wake up above the clouds',
    heroText: 'Three wooden cabins on a ridge in the Carpathians. No neighbours, no television, one very good stove.',
    heroAction: 'Choose your dates',
    buildTitle: 'Put together by hand',
    buildSteps: [
      ['Six stone footings', 'The cabin touches the meadow in six places, so the grass keeps growing under it.'],
      ['Five spruce frames', 'Each one is a triangle, the shape that snow has the hardest time breaking.'],
      ['A roof down to the ground', 'Boards go on from the bottom up, and the snow slides off on its own.'],
      ['Glass, a door and a fire', 'The last thing we do is light the stove. Then it is yours.'],
    ],
    cabinsTitle: 'Three cabins, far enough apart',
    sleeps: 'Sleeps', perNight: 'from ₴{price} a night', choose: 'Book {name}',
    bookTitle: 'When are you coming?',
    cabin: 'Cabin', arrival: 'Arrival', departure: 'Departure', guests: 'Guests',
    nights: { one: '{count} night', other: '{count} nights' },
    action: 'Send the request',
    done: 'This is where your request would go out. The site is a demo, so nothing was sent.',
    errors: {
      missingDates: 'Choose both dates to see the price.',
      pastArrival: 'The arrival day has already passed.',
      wrongOrder: 'Departure has to be after arrival.',
      tooLong: 'We can book up to 21 nights at once.',
      tooManyGuests: 'This cabin is too small for that many guests.',
    },
    footer: 'Smereka means spruce in the Carpathian dialects of Ukrainian.',
  },
  uk: {
    htmlLang: 'uk',
    title: 'Смерека, будиночки в Карпатах',
    description: 'Три дерев’яні будиночки над хмарами. Пет-проєкт: це місце вигадане.',
    notice: 'Пет-проєкт. Місце вигадане, бронювання несправжні.',
    otherLanguage: 'In English',
    navCabins: 'Будиночки', navBuild: 'Як вони збудовані', navBook: 'Забронювати',
    heroTitle: 'Прокинутися над хмарами',
    heroText: 'Три дерев’яні будиночки на карпатському хребті. Без сусідів, без телевізора, з дуже доброю піччю.',
    heroAction: 'Обрати дати',
    buildTitle: 'Складено руками',
    buildSteps: [
      ['Шість кам’яних опор', 'Будиночок торкається полонини в шести точках, тож трава під ним росте далі.'],
      ['П’ять смерекових рам', 'Кожна з них трикутна, а трикутник снігу зламати найважче.'],
      ['Дах до самої землі', 'Дошки кладемо знизу вгору, і сніг сповзає сам.'],
      ['Скло, двері та вогонь', 'Наостанок розпалюємо піч. Далі будиночок ваш.'],
    ],
    cabinsTitle: 'Три будиночки на відстані',
    sleeps: 'Місць', perNight: 'від ₴{price} за ніч', choose: 'Забронювати {name}',
    bookTitle: 'Коли вас чекати?',
    cabin: 'Будиночок', arrival: 'Заїзд', departure: 'Виїзд', guests: 'Гостей',
    nights: { one: '{count} ніч', few: '{count} ночі', many: '{count} ночей', other: '{count} ночі' },
    action: 'Надіслати запит',
    done: 'Тут ваш запит пішов би до нас. Це демо, тому нічого не надіслано.',
    errors: {
      missingDates: 'Оберіть обидві дати, щоб побачити ціну.',
      pastArrival: 'День заїзду вже минув.',
      wrongOrder: 'Виїзд має бути пізніше за заїзд.',
      tooLong: 'За раз можна забронювати до 21 ночі.',
      tooManyGuests: 'Цей будиночок замалий для такої кількості гостей.',
    },
    footer: 'Смерекою в Карпатах називають ялину.',
  },
} as const satisfies Record<Locale, unknown>;

export type Copy = (typeof copy)[Locale];

export const fillIn = (template: string, values: Readonly<Record<string, string | number>>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values[key] ?? placeholder));

export function countNights(locale: Locale, count: number): string {
  const forms: Partial<Record<Intl.LDMLPluralRule, string>> = copy[locale].nights;
  const template = forms[new Intl.PluralRules(locale).select(count)] ?? copy[locale].nights.other;
  return fillIn(template, { count });
}

export const formatPrice = (locale: Locale, hryvnias: number): string =>
  new Intl.NumberFormat(locale).format(hryvnias);
