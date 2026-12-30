import Link from 'next/link';
import { photo } from '@/lib/asset';
import { categories } from '@/lib/categories';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { ProductGrid } from './ProductCard';

/** A titled grid of products with a link to the rest. */
export function ProductSection({ title, href, link, products }: { title: string; href: string; link: string; products: Product[] }) {
  return (
    <section className="block">
      <div className="block-head">
        <h2>{title}</h2>
        <Link className="wide more" href={href}>{link}</Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}

/** One piece per category, all hanging from one rail; the panel under the mouse opens wider. */
export function CategoryTiles() {
  return (
    <section className="cats">
      <h2>Shop by category</h2>
      <ul>
        {categories.map((c) => (
          <li key={c.id} style={{ background: c.tint }}>
            <Link href={`/shop/${c.id}`}>
              <img src={photo(c.cover)} alt="" loading="lazy" />
              <span>{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The newest piece large, the next four beside it. */
export function NewIn({ products }: { products: Product[] }) {
  const [first, ...rest] = products;
  return (
    <section className="block">
      <div className="block-head">
        <h2>New in</h2>
        <Link className="wide more" href="/shop">Shop all</Link>
      </div>
      <div className="new">
        <Link className="new-first" href={`/product/${first.id}`} style={{ background: first.tint }}>
          <img src={photo(first.photos[0])} alt="" loading="lazy" />
          <span className="new-name">{first.name}</span>
          <span className="price">{money(first.price)}</span>
        </Link>
        <ProductGrid products={rest} />
      </div>
    </section>
  );
}

type BannerProps = { title: string; text: string; href: string; link: string; back: string; photos: string[] };

/** Pieces hanging in front of a very large word. */
export function WordBanner({ title, text, href, link, back, photos }: BannerProps) {
  return (
    <section className="word" style={{ background: back }}>
      <h2>{title}</h2>
      <div className="word-photos">{photos.map((name) => <img key={name} src={photo(name)} alt="" loading="lazy" />)}</div>
      <div className="word-foot">
        <p>{text}</p>
        <Link className="solid wide link-button" href={href}>{link}</Link>
      </div>
    </section>
  );
}

/** A smaller promotion with a few overlapping pieces. */
export function Banner({ title, text, href, link, back, photos }: BannerProps) {
  return (
    <section className="banner" style={{ background: back }}>
      <div className="banner-text">
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="solid wide link-button" href={href}>{link}</Link>
      </div>
      <div className={`banner-photos n${photos.length}`}>{photos.map((name) => <img key={name} src={photo(name)} alt="" loading="lazy" />)}</div>
    </section>
  );
}

export const lowest = (products: Product[]) => money(Math.min(...products.map((p) => p.price)));
