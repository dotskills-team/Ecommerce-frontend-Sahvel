import type { Lang } from './i18n';

const format = { en: new Intl.NumberFormat('en-IN'), bn: new Intl.NumberFormat('bn-BD') };
/** Prices are whole taka everywhere in the app. */
export const money = (amount: number, lang: Lang) => `৳${format[lang].format(amount)}`;
export const number = (n: number, lang: Lang) => format[lang].format(n);
