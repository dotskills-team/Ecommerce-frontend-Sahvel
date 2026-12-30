import { productImage } from '@/lib/asset';
import { getProducts } from '@/lib/catalog';
import { categories } from '@/lib/categories';

/** One piece per category on a shared rail, its name below; each leads to that category's section. */
export async function Categories() {
  const products = await getProducts();
  return (
    <section id="categories" className="cats">
      <h2 className="big">Categories</h2>
      <ul>
        {categories.map((c) => {
          const p = products.find((x) => x.id === c.cover)!;
          return (
            <li key={c.id}>
              <a href={`#${c.id}`}>
                <span className="cats-photo">
                  <img src={productImage(p)} alt="" width={p.image.width} height={p.image.height} loading="lazy" style={{ '--hook': p.image.hook } as React.CSSProperties} />
                </span>
                <span className="cats-name">{c.name}<span aria-hidden>→</span></span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
