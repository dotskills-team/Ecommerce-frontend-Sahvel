'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ui, type Lang } from '@/lib/i18n';
import type { Text } from '@/lib/types';

type Value = { lang: Lang; setLang: (lang: Lang) => void; t: (text: Text) => string };

const LangContext = createContext<Value | null>(null);
const KEY = 'sahvel-lang';

/** English first; the customer's choice is remembered on their device. */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState<Lang>('en');

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === 'bn') set('bn');
    } catch {
      /* private mode: starts in English */
    }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback((next: Lang) => {
    set(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the choice lasts until the tab closes */
    }
  }, []);

  const value = useMemo<Value>(() => ({ lang, setLang, t: (text) => text[lang] }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang must be used inside LangProvider');
  return value;
}

export function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang" role="group" aria-label={t(ui.language)}>
      <button aria-pressed={lang === 'en'} lang="en" onClick={() => setLang('en')}>EN</button>
      <button aria-pressed={lang === 'bn'} lang="bn" onClick={() => setLang('bn')}>বাংলা</button>
    </div>
  );
}
