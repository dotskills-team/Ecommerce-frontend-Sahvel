'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { photo } from '@/lib/asset';
import { count as number } from '@/lib/money';
import { site } from '@/lib/site';
import { useCategories } from './Categories';
import { useCart } from './CartProvider';
import { LangButton, useLang } from './Lang';
import { Logo } from './Logo';
import { Modal } from './Modal';

export function Header() {
  const { count, lines, total, setQty } = useCart();
  const path = usePathname();
  const categories = useCategories();
  const { lang, t, of, cash } = useLang();
  const [open, setOpen] = useState<'bag' | 'menu' | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // the homepage hero stays on screen for a while: the header keeps clear until it is over
    const onScroll = () => {
      const hero = document.querySelector<HTMLElement>('.hero-scroll');
      setScrolled(window.scrollY > (hero ? hero.offsetHeight - window.innerHeight : 0) + 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [path]);

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <div className="bar">
        <Link className="brand" href="/" aria-label={t(`${site.name}, home`, `${site.name}, হোম`)}><Logo /></Link>
        <nav className="nav" aria-label={t('Main', 'প্রধান মেনু')}>
          <Link href="/shop" aria-current={path === '/shop' ? 'page' : undefined}>{t('Shop all', 'সব কাপড়')}</Link>
          {categories.slice(0, 7).map((c) => <Link key={c.id} href={`/shop/${c.id}`} style={{ '--tint': c.tint } as React.CSSProperties} aria-current={path === `/shop/${c.id}` ? 'page' : undefined}>{t(c.short, c.bn.short)}</Link>)}
          <a href="#shop">{t('Our shop', 'আমাদের দোকান')}</a>
        </nav>
        <div className="actions">
          <Link className="track-button" href="/track" aria-current={path === '/track' ? 'page' : undefined} aria-label={t('Where is my order?', 'আমার অর্ডার কোথায়?')} title={t('Where is my order?', 'আমার অর্ডার কোথায়?')}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M2 6h12v11H2zM14 10h4.500L22 13.500V17h-8zM6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4" /></svg>
            <span>{t('My order', 'আমার অর্ডার')}</span>
          </Link>
          <LangButton />
          <button className="bag-button" onClick={() => setOpen('bag')} aria-label={t(`Bag, ${count} items`, `ব্যাগ, ${number(count, lang)}টি`)}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M4.500 8h15l1 13h-17zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500" /></svg>
            <span className="bag-text">{t('Bag', 'ব্যাগ')}</span>
            <span key={count} className="count">{number(count, lang)}</span>
          </button>
          <button className="menu-button" onClick={() => setOpen('menu')} aria-label={t('Menu', 'মেনু')}><i /><i /></button>
        </div>
      </div>

      <Modal open={open === 'menu'} onClose={() => setOpen(null)} label={t('Menu', 'মেনু')} className="drawer">
        <button className="close wide" onClick={() => setOpen(null)}>{t('Close', 'বন্ধ করুন')}</button>
        <nav className="menu">
          <Link href="/" onClick={() => setOpen(null)}>{t('Home', 'হোম')}</Link>
          <Link href="/shop" onClick={() => setOpen(null)}>{t('Shop all', 'সব কাপড়')}</Link>
          {categories.map((c) => <Link key={c.id} href={`/shop/${c.id}`} onClick={() => setOpen(null)}>{t(c.name, c.bn.name)}</Link>)}
          <Link href="/track" onClick={() => setOpen(null)}>{t('My order', 'আমার অর্ডার')}</Link>
          <a href="#shop" onClick={() => setOpen(null)}>{t('Our shop', 'আমাদের দোকান')}</a>
        </nav>
      </Modal>

      <Modal open={open === 'bag'} onClose={() => setOpen(null)} label={t('Bag', 'ব্যাগ')} className="drawer">
        <button className="close wide" onClick={() => setOpen(null)}>{t('Close', 'বন্ধ করুন')}</button>
        <h2>{t('Bag', 'ব্যাগ')}</h2>
        {lines.length === 0 ? (
          <>
            <p>{t('Your bag is empty.', 'আপনার ব্যাগ খালি।')}</p>
            <Link className="solid wide link-button" href="/shop" onClick={() => setOpen(null)}>{t('See all clothes', 'সব কাপড় দেখুন')}</Link>
          </>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.productId + l.size}>
                  <img src={photo(l.product.photos[0])} alt="" />
                  <div>
                    <Link href={`/product/${l.productId}`} onClick={() => setOpen(null)}><strong>{of(l.product).name}</strong></Link>
                    <span>{t('Size', 'সাইজ')} {l.size}</span>
                    <span className="qty">
                      <button onClick={() => setQty(l.productId, l.size, l.qty - 1)} aria-label={t(`One less ${l.product.name}`, `${l.product.bn.name} একটি কমান`)}>−</button>
                      {number(l.qty, lang)}
                      <button onClick={() => setQty(l.productId, l.size, l.qty + 1)} aria-label={t(`One more ${l.product.name}`, `${l.product.bn.name} একটি বাড়ান`)}>+</button>
                    </span>
                  </div>
                  <b>{cash(l.product.price * l.qty)}</b>
                </li>
              ))}
            </ul>
            <p className="total"><span>{t('Total', 'মোট')}</span><b>{cash(total)}</b></p>
            <Link className="solid wide link-button" href="/checkout" onClick={() => setOpen(null)}>{t('Order now', 'অর্ডার করুন')}</Link>
          </>
        )}
      </Modal>
    </header>
  );
}
