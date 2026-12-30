import Link from 'next/link';
import { productImage } from '@/lib/asset';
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
                <span className="tile-photo"><img src={productImage(p)} alt="" width={p.image.width} height={p.image.height} loading="lazy" /></span>
                <span className="tile-name">{c.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type BannerProps = { title: string; text: string; href: string; link: string; back: string; pieces: Product[] };

/** A coloured promotion with a few pieces hanging in it. */
export function Banner({ title, text, href, link, back, pieces }: BannerProps) {
  return (
    <section className="banner" style={{ background: back }}>
      <div className="banner-text">
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="solid wide link-button" href={href}>{link}</Link>
      </div>
      <div className="banner-photos">
        {pieces.map((p) => <img key={p.id} src={productImage(p)} alt="" width={p.image.width} height={p.image.height} loading="lazy" />)}
      </div>
    </section>
  );
}

export const lowest = (products: Product[]) => money(Math.min(...products.map((p) => p.price)));
