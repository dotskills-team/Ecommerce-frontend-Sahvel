import Link from 'next/link';
import { photo } from '@/lib/asset';
import { categories as first, type ShopCategory } from '@/lib/categories';
import { count, money } from '@/lib/money';
import type { ShopInfo } from '@/lib/shop';
import type { Lang, Product } from '@/lib/types';
import { T } from './Lang';
import { ProductGrid } from './ProductCard';

/** A titled grid of products with a link to the rest. */
export function ProductSection({ title, href, link, products }: { title: React.ReactNode; href: string; link: React.ReactNode; products: Product[] }) {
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

/** What lies on the tiles of the first categories, until the owner gives one another photo. Two photos make it a wide tile. */
const wall: Record<string, string[]> = {
  jackets: ['denim', 'wool'],
  shirts: ['hearts'],
  trousers: ['jeans-black', 'jeans-light'],
  knitwear: ['mohair'],
  tees: ['polo-coral', 'polo-white'],
  blazers: ['blue-blazer', 'tux'],
};

const tilePhotos = (c: ShopCategory, products: Product[]) => {
  if (wall[c.id] && first.some((f) => f.id === c.id && f.cover === c.cover)) return wall[c.id];
  const own = c.cover || products.find((p) => p.category === c.id)?.photos[0];
  return own ? [own] : [];
};

/** The categories as a wall of wide and narrow tiles, with the clothes larger than their tile. */
export function CategoryWall({ categories, products }: { categories: ShopCategory[]; products: Product[] }) {
  const note = (list: Product[]) => ({
    en: list.length ? `${list.length} pieces, from ${lowest(list)}` : 'Coming soon', bn: list.length ? `${count(list.length, 'bn')}টি, ${lowest(list, 'bn')} থেকে` : 'শিগগিরই আসছে',
  });
  return (
    <section className="block">
      <div className="block-head">
        <h2><T en="Shop by category" bn="ক্যাটাগরি" /></h2>
        <Link className="wide more" href="/shop"><T en="Shop all" bn="সব কাপড়" /></Link>
      </div>
      <ul className="wall">
        {categories.map((c) => ({ c, photos: tilePhotos(c, products) })).map(({ c, photos }) => (
          <li key={c.id} className={photos.length > 1 ? 'broad' : undefined} style={{ background: c.tint }}>
            <Link href={`/shop/${c.id}`}>
              <span className="wall-photos">{photos.map((name) => <img key={name} src={photo(name)} alt="" loading="lazy" />)}</span>
              <span className="wall-name"><T en={c.name} bn={c.bn.name} /></span>
              <span className="wall-note"><T {...note(products.filter((p) => p.category === c.id))} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The owner's own pictures for a sale or a festival (Settings, Homepage). */
export function Banners({ list }: { list: ShopInfo['home']['banners'] }) {
  if (!list.length) return null;
  return (
    <section className="block own-banners">
      {list.map((b, i) => {
        const inside = <><img src={photo(b.image)} alt="" loading="lazy" /><span className="own-words"><T {...b.title} /></span></>;
        return !b.link ? <div key={i} className="own-banner">{inside}</div>
          : b.link.startsWith('/') ? <Link key={i} className="own-banner" href={b.link}>{inside}</Link>
          : <a key={i} className="own-banner" href={b.link} target="_blank" rel="noopener noreferrer">{inside}</a>;
      })}
    </section>
  );
}

/** The newest piece large, the next four beside it. */
export function NewIn({ products }: { products: Product[] }) {
  const [first, ...rest] = products;
  if (!first) return null;
  return (
    <section className="block">
      <div className="block-head">
        <h2><T en="New in" bn="নতুন এসেছে" /></h2>
        <Link className="wide more" href="/shop"><T en="Shop all" bn="সব কাপড়" /></Link>
      </div>
      <div className="new">
        <Link className="new-first" href={`/product/${first.id}`} style={{ background: first.tint }}>
          <img src={photo(first.photos[0])} alt="" loading="lazy" />
          <span className="new-name"><T en={first.name} bn={first.bn.name} /></span>
          <span className="price"><T en={money(first.price)} bn={money(first.price, 'bn')} /></span>
        </Link>
        <ProductGrid products={rest} />
      </div>
    </section>
  );
}

type BannerProps = { title: React.ReactNode; text: React.ReactNode; href: string; link: React.ReactNode; back: string; photos: string[] };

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

export const lowest = (products: Product[], lang: Lang = 'en') => (products.length ? money(Math.min(...products.map((p) => p.price)), lang) : '');
