'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { LANG_KEY as KEY } from './langScript';
import { money } from '@/lib/money';
import type { Lang, Product } from '@/lib/types';

/**
 * The language of the site. It lives in <html lang>, which the small script in app/layout.tsx sets before
 * anything is drawn, and is remembered in localStorage. Pages are built in English.
 */
const EVENT = 'sahvel-lang';
const subscribe = (f: () => void) => { window.addEventListener(EVENT, f); return () => window.removeEventListener(EVENT, f); };
const read = (): Lang => (document.documentElement.lang === 'bn' ? 'bn' : 'en');

export function setLang(lang: Lang) {
  document.documentElement.lang = lang;
  try { localStorage.setItem(KEY, lang); } catch { /* private mode: lasts until the page is reloaded */ }
  window.dispatchEvent(new Event(EVENT));
}

/** t('Bag', 'ব্যাগ') picks the text, of(product) gives a product with its texts in the current language. */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, read, () => 'en' as Lang);
  return {
    lang,
    t: <A,>(en: A, bn: A) => (lang === 'bn' ? bn : en),
    of: <P extends Pick<Product, 'name' | 'detail' | 'fabric' | 'bn'>>(p: P): P => (lang === 'bn' ? { ...p, ...p.bn } : p),
    cash: (n: number) => money(n, lang),
  };
}

/** A text in both languages, for use in server components. */
export function T({ en, bn }: { en: string; bn: string }) {
  return useLang().t(en, bn);
}

export function LangButton() {
  const { lang, t } = useLang();
  // The "not found" page is drawn anew in the browser, which puts <html lang> back to English.
  useEffect(() => { try { if (read() === 'en' && localStorage.getItem(KEY) === 'bn') setLang('bn'); } catch { /* private mode */ } }, []);
  // a page that waited for its Bangla texts can show now
  useEffect(() => { if (lang === read()) delete document.documentElement.dataset.wait; }, [lang]);
  return (
    <button className="lang-button" lang={t('bn', 'en')} onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} aria-label={t('বাংলায় দেখুন', 'Switch to English')}>
      <span className="lang-long">{t('বাংলা', 'English')}</span><span className="lang-short">{t('বাং', 'EN')}</span>
    </button>
  );
}
