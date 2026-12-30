'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { photo } from '@/lib/asset';
import { categories } from '@/lib/categories';
import { money } from '@/lib/money';
import { site } from '@/lib/site';
import { useCart } from './CartProvider';
import { Logo } from './Logo';
import { Modal } from './Modal';

export function Header() {
  const { count, lines, total, setQty } = useCart();
  const path = usePathname();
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
        <Link className="brand" href="/" aria-label={`${site.name}, home`}><Logo /></Link>
        <nav className="nav" aria-label="Main">
          <Link href="/shop" aria-current={path === '/shop' ? 'page' : undefined}>Shop all</Link>
          {categories.map((c) => <Link key={c.id} href={`/shop/${c.id}`} style={{ '--tint': c.tint } as React.CSSProperties} aria-current={path === `/shop/${c.id}` ? 'page' : undefined}>{c.short}</Link>)}
          <a href="#shop">Our shop</a>
        </nav>
        <div className="actions">
          <button className="bag-button" onClick={() => setOpen('bag')} aria-label={`Bag, ${count} items`}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M4.500 8h15l1 13h-17zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500" /></svg>
            <span className="bag-text">Bag</span>
            <span key={count} className="count">{count}</span>
          </button>
          <button className="menu-button" onClick={() => setOpen('menu')} aria-label="Menu"><i /><i /></button>
        </div>
      </div>

      <Modal open={open === 'menu'} onClose={() => setOpen(null)} label="Menu" className="drawer">
        <button className="close wide" onClick={() => setOpen(null)}>Close</button>
        <nav className="menu">
          <Link href="/" onClick={() => setOpen(null)}>Home</Link>
          <Link href="/shop" onClick={() => setOpen(null)}>Shop all</Link>
          {categories.map((c) => <Link key={c.id} href={`/shop/${c.id}`} onClick={() => setOpen(null)}>{c.name}</Link>)}
          <a href="#shop" onClick={() => setOpen(null)}>Our shop</a>
        </nav>
      </Modal>

      <Modal open={open === 'bag'} onClose={() => setOpen(null)} label="Bag" className="drawer">
        <button className="close wide" onClick={() => setOpen(null)}>Close</button>
        <h2>Bag</h2>
        {lines.length === 0 ? (
          <>
            <p>Your bag is empty.</p>
            <Link className="solid wide link-button" href="/shop" onClick={() => setOpen(null)}>See all clothes</Link>
          </>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.productId + l.size}>
                  <img src={photo(l.product.photos[0])} alt="" />
                  <div>
                    <Link href={`/product/${l.productId}`} onClick={() => setOpen(null)}><strong>{l.product.name}</strong></Link>
                    <span>Size {l.size}</span>
                    <span className="qty">
                      <button onClick={() => setQty(l.productId, l.size, l.qty - 1)} aria-label={`One less ${l.product.name}`}>−</button>
                      {l.qty}
                      <button onClick={() => setQty(l.productId, l.size, l.qty + 1)} aria-label={`One more ${l.product.name}`}>+</button>
                    </span>
                  </div>
                  <b>{money(l.product.price * l.qty)}</b>
                </li>
              ))}
            </ul>
            <p className="total"><span>Total</span><b>{money(total)}</b></p>
            <button className="solid wide" disabled>Checkout opens soon</button>
          </>
        )}
      </Modal>
    </header>
  );
}
