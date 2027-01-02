'use client';

import { count } from '@/lib/money';
import type { PointRules } from '@/lib/shop';
import { useLang } from './Lang';

/** How the points work, in the numbers the owner chose. */
export function PointRulesText({ points: p }: { points: PointRules }) {
  const { lang, t, cash } = useLang();
  const n = (x: number) => count(x, lang);
  return (
    <ul>
      {p.earnPer > 0 && <li>{t(`1 point for every ${cash(p.earnPer)} of clothes.`, `প্রতি ${cash(p.earnPer)} কেনায় ১ পয়েন্ট।`)}</li>}
      {p.target > 0 && <li>{t(`Buy clothes for ${cash(p.target)} in one month and get ${n(p.bonus)} points extra.`, `এক মাসে ${cash(p.target)} কিনলে আরও ${n(p.bonus)} পয়েন্ট বোনাস।`)}</li>}
      <li>{t(`1 point is worth ${cash(p.value)}. Use your points in the shop, or ask us when you order by phone.`, `১ পয়েন্টের দাম ${cash(p.value)}। দোকানে এসে, বা ফোনে অর্ডার দেওয়ার সময় বলে পয়েন্ট দিয়ে কিনতে পারবেন।`)}</li>
      <li>{t('Always give the same mobile number, in the shop and on the website. Points for an online order are added when it is delivered.', 'দোকানে ও ওয়েবসাইটে সব সময় একই মোবাইল নম্বর দিন। অনলাইন অর্ডারের পয়েন্ট কাপড় পৌঁছানোর পর জমা হয়।')}</li>
    </ul>
  );
}

/** Under the total on the order page. */
export function PointsForOrder({ points: p, goods }: { points: PointRules; goods: number }) {
  const { lang, t, cash } = useLang();
  const earn = p.earnPer > 0 ? Math.floor(goods / p.earnPer) : 0;
  if (!earn && !p.target) return null;
  return (
    <p className="points-note">
      {earn > 0 && <b>{t(`This order gives you ${earn} points, worth ${cash(earn * p.value)}. `, `এই অর্ডারে ${count(earn, lang)} পয়েন্ট পাবেন, দাম ${cash(earn * p.value)}। `)}</b>}
      {p.target > 0 && t(`Buy for ${cash(p.target)} in one month and get ${p.bonus} more.`, `এক মাসে ${cash(p.target)} কিনলে আরও ${count(p.bonus, lang)} পয়েন্ট।`)}
    </p>
  );
}

export type MyPoints = { earned: number; balance: number; value: number; left: number; bonus: number };
/** On the order page after delivery. */
export function PointsNow({ points: p }: { points: MyPoints }) {
  const { lang, t, cash } = useLang();
  const have = Math.max(0, p.balance);
  return (
    <p className="points-note">
      <b>{t(`You have ${have} points, worth ${cash(have * p.value)}.`, `আপনার ${count(have, lang)} পয়েন্ট আছে, দাম ${cash(have * p.value)}।`)}</b>{' '}
      {p.earned > 0 && t(`This order gave ${p.earned}. `, `এই অর্ডার থেকে পেয়েছেন ${count(p.earned, lang)}। `)}
      {p.left > 0 && t(`Buy for ${cash(p.left)} more this month and get ${p.bonus} points extra.`, `এই মাসে আরও ${cash(p.left)} কিনলে ${count(p.bonus, lang)} পয়েন্ট বোনাস।`)}
    </p>
  );
}
