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

export function CategoryTiles({ products }: { products: Product[] }) {
  return (
    <section className="block">
      <div className="block-head"><h2>Shop by category</h2></div>
      <ul className="tiles">
        {categories.map((c) => {
          const p = products.find((x) => x.id === c.cover)!;
          return (
            <li key={c.id}>
              <Link href={`/shop/${c.id}`}>
                <span className="tile-photo"><img src={photo(p.photos[0])} alt="" width={960} height={1200} loading="lazy" /></span>
                <span className="tile-name">{c.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type BannerProps = { title: string; text: string; href: string; link: string; image: string; dark?: boolean };

/** A promotion on a full photo. `dark` is for dark photos: the text turns white. */
export function Banner({ title, text, href, link, image, dark }: BannerProps) {
  return (
    <section className={dark ? 'banner dark' : 'banner'}>
      <img src={photo(image)} alt="" loading="lazy" />
      <div className="banner-text">
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="solid wide link-button" href={href}>{link}</Link>
      </div>
    </section>
  );
}

export const lowest = (products: Product[]) => money(Math.min(...products.map((p) => p.price)));
