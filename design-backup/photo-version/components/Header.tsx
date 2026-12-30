'use client';

import { useEffect, useState } from 'react';
import { ui } from '@/lib/i18n';
import { money, number } from '@/lib/money';
import { site } from '@/lib/site';
import type { Category, Product } from '@/lib/types';
import { useCart } from './CartProvider';
import { LangSwitch, useLang } from './LangProvider';
import { Modal } from './Modal';
import { Photo } from './Photo';
import { ProductDialog } from './ProductDialog';

export function Header({ categories, products }: { categories: Category[]; products: Product[] }) {
  const { count, lines, total, setQty } = useCart();
  const { t, lang } = useLang();
  const [open, setOpen] = useState<'bag' | 'menu' | 'search' | null>(null);
  const [query, setQuery] = useState('');
  const [taken, setTaken] = useState<Product | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const close = () => setOpen(null);

  // Both languages are searched, whichever one is showing.
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((p) => {
    const category = categories.find((c) => c.id === p.category)?.name;
    const text = [p.name, p.detail, category].map((x) => (x ? `${x.en} ${x.bn}` : '')).join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  });

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <button className="menu-button" onClick={() => setOpen('menu')} aria-label={t(ui.menu)}><i /><i /></button>
      <a className="brand" href="#top">{site.name}</a>
      <nav className="header-nav" aria-label={t(ui.shop)}>
        {categories.map((c) => <a key={c.id} href={`#${c.id}`}>{t(c.name)}</a>)}
      </nav>
      <div className="header-side">
        <button className="text-button" onClick={() => { setQuery(''); setOpen('search'); }}>{t(ui.search)}</button>
        <LangSwitch />
        <button className="text-button" onClick={() => setOpen('bag')}>{t(ui.bag)} <span key={count} className="count">{number(count, lang)}</span></button>
      </div>

      <Modal open={open === 'menu'} onClose={close} label={t(ui.menu)} className="drawer from-left">
        <button className="close" onClick={close}>{t(ui.close)}</button>
        <nav className="menu">
          {categories.map((c) => <a key={c.id} href={`#${c.id}`} onClick={close}>{t(c.name)}</a>)}
          <a href="#looks" onClick={close}>{t(ui.looks)}</a>
          <a href="#shop" onClick={close}>{t(ui.visit)}</a>
        </nav>
        <LangSwitch />
      </Modal>

      <Modal open={open === 'search'} onClose={close} label={t(ui.search)} className="drawer">
        <button className="close" onClick={close}>{t(ui.close)}</button>
        <input className="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t(ui.search)} placeholder={t(ui.searchHint)} />
        <p className="sr" role="status">{number(found.length, lang)}</p>
        {found.length === 0 && <p>{t(ui.noResults)}</p>}
        <ul className="lines">
          {found.map((p) => (
            <li key={p.id}>
              <button
                className="result"
                onClick={() => { close(); setTaken(p); }}
              >
                <Photo product={p} alt="" />
                <span>{t(p.name)}</span>
                <span>{money(p.price, lang)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>

      <Modal open={open === 'bag'} onClose={close} label={t(ui.bag)} className="drawer">
        <button className="close" onClick={close}>{t(ui.close)}</button>
        <h2>{t(ui.bag)}</h2>
        {lines.length === 0 ? (
          <p>{t(ui.bagEmpty)}</p>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.productId + l.size} className="line-item">
                  <Photo product={l.product} alt="" />
                  <div>
                    <strong>{t(l.product.name)}</strong>
                    <span>{t(ui.size)} {l.size}</span>
                    <span className="qty">
                      <button onClick={() => setQty(l.productId, l.size, l.qty - 1)} aria-label={`${t(ui.less)}: ${t(l.product.name)}`}>−</button>
                      {number(l.qty, lang)}
                      <button onClick={() => setQty(l.productId, l.size, l.qty + 1)} aria-label={`${t(ui.more)}: ${t(l.product.name)}`}>+</button>
                    </span>
                  </div>
                  <span>{money(l.product.price * l.qty, lang)}</span>
                </li>
              ))}
            </ul>
            <p className="total"><span>{t(ui.total)}</span><b>{money(total, lang)}</b></p>
            <button className="button" disabled>{t(ui.checkoutSoon)}</button>
          </>
        )}
      </Modal>
      <ProductDialog product={taken} onClose={() => setTaken(null)} />
    </header>
  );
}
