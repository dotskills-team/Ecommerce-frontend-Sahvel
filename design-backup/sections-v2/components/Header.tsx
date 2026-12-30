'use client';

import { useEffect, useState } from 'react';
import { productImage } from '@/lib/asset';
import { categories } from '@/lib/categories';
import { money } from '@/lib/money';
import { site } from '@/lib/site';
import { useCart } from './CartProvider';
import { Modal } from './Modal';

export function Header() {
  const { count, lines, total, setQty } = useCart();
  const [open, setOpen] = useState<'bag' | 'menu' | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <a className="brand" href="#rail">{site.name}</a>
      <div className="actions">
        <nav className="nav wide" aria-label="Main">
          {categories.map((c) => <a key={c.id} href={`#${c.id}`}>{c.short}</a>)}
          <a href="#looks">Looks</a>
          <a href="#shop">Our shop</a>
        </nav>
        <button className="bag-button wide" onClick={() => setOpen('bag')} aria-label={`Bag, ${count} items`}>
          Bag <span key={count} className="count">{count}</span>
        </button>
        <button className="menu-button" onClick={() => setOpen('menu')} aria-label="Menu"><i /><i /></button>
      </div>
      <p className="wide sub">{site.season}</p>
      <p className="wide sub end">{site.place}</p>

      <Modal open={open === 'menu'} onClose={() => setOpen(null)} label="Menu" className="drawer">
        <button className="close wide" onClick={() => setOpen(null)}>Close</button>
        <nav className="menu">
          <a href="#rail" onClick={() => setOpen(null)}>The Rail</a>
          <a href="#looks" onClick={() => setOpen(null)}>Looks</a>
          {categories.map((c) => <a key={c.id} href={`#${c.id}`} onClick={() => setOpen(null)}>{c.name}</a>)}
          <a href="#shop" onClick={() => setOpen(null)}>Our shop</a>
        </nav>
      </Modal>

      <Modal open={open === 'bag'} onClose={() => setOpen(null)} label="Bag" className="drawer">
        <button className="close wide" onClick={() => setOpen(null)}>Close</button>
        <h2>Bag</h2>
        {lines.length === 0 ? (
          <p>Nothing here yet. Take a piece down from the rail.</p>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.productId + l.size}>
                  <img src={productImage(l.product)} alt="" width={l.product.image.width} height={l.product.image.height} />
                  <div>
                    <strong>{l.product.name}</strong>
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
