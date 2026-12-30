'use client';

import { ui } from '@/lib/i18n';
import { useLang } from './LangProvider';
import { Photo } from './Photo';

export function Hero() {
  const { t } = useLang();
  return (
    <section id="top" className="hero">
      <div className="hero-photos" aria-hidden>
        <Photo product={{ id: 'coat-green', focus: '50% 40%' }} alt="" eager />
        <Photo product={{ id: 'biker-brown', focus: '50% 20%' }} alt="" eager />
        <Photo product={{ id: 'denim-women', focus: '50% 30%' }} alt="" eager />
      </div>
      <div className="hero-text">
        <h1>{t(ui.season)}</h1>
        <div>
          <p>{t(ui.heroText)}</p>
          <a className="button" href="#categories">{t(ui.shopNow)}</a>
        </div>
      </div>
    </section>
  );
}
