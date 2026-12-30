import type { Lang } from './types';

const formats = { en: new Intl.NumberFormat('en-IN'), bn: new Intl.NumberFormat('bn-BD') };
/** Whole numbers, in Bangla digits when the site is in Bangla. */
export const count = (n: number, lang: Lang = 'en') => formats[lang].format(n);
/** Prices are whole taka everywhere in the app. */
export const money = (amount: number, lang: Lang = 'en') => `৳${count(amount, lang)}`;
