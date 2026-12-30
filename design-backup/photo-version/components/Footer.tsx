'use client';

import { ui } from '@/lib/i18n';
import { site } from '@/lib/site';
import type { Category } from '@/lib/types';
import { LangSwitch, useLang } from './LangProvider';

export function Footer({ categories }: { categories: Category[] }) {
  const { t } = useLang();
  return (
    <footer id="shop">
      <div className="foot-grid">
        <div>
          <h2>{t(ui.visit)}</h2>
          <address>{site.address.map((l) => <span key={l.en}>{t(l)}</span>)}</address>
        </div>
        <nav aria-label={t(ui.shop)}>
          <h2>{t(ui.shop)}</h2>
          <div className="foot-links">
            {categories.map((c) => <a key={c.id} href={`#${c.id}`}>{t(c.name)}</a>)}
          </div>
        </nav>
        <div>
          <h2>{t(ui.language)}</h2>
          <LangSwitch />
        </div>
      </div>
      <div className="foot-end">
        <span className="brand">{site.name}</span>
        <p>{t(ui.sampleNote)}</p>
      </div>
    </footer>
  );
}
