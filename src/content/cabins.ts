import type { Locale } from './locale';

export interface Cabin {
  readonly id: string;
  readonly name: string;
  readonly sleeps: number;
  /** Whole hryvnias per night, Sunday to Thursday. */
  readonly weekdayPrice: number;
  /** Whole hryvnias for the nights that start on Friday and Saturday. */
  readonly weekendPrice: number;
  readonly description: Readonly<Record<Locale, string>>;
}

export const cabins: readonly [Cabin, ...Cabin[]] = [
  {
    id: 'kedr', name: 'Kedr', sleeps: 2, weekdayPrice: 3_200, weekendPrice: 4_100,
    description: {
      en: 'One room under the ridge, a bed at the window and a stove you can reach from it.',
      uk: 'Одна кімната під самим гребенем, ліжко біля вікна і піч на відстані руки.',
    },
  },
  {
    id: 'yalyna', name: 'Yalyna', sleeps: 4, weekdayPrice: 4_600, weekendPrice: 5_900,
    description: {
      en: 'A loft for the children, a long table for everyone and a porch that gets the first sun.',
      uk: 'Антресоль для дітей, довгий стіл для всіх і ґанок, куди сонце приходить найперше.',
    },
  },
  {
    id: 'buk', name: 'Buk', sleeps: 6, weekdayPrice: 6_900, weekendPrice: 8_800,
    description: {
      en: 'Two bedrooms, a sauna with a view of the valley and room to dry six pairs of boots.',
      uk: 'Дві спальні, сауна з видом на долину і місце, щоб висушити шість пар черевиків.',
    },
  },
];
