'use client';

import { ui } from '@/lib/i18n';
import type { Category, Product } from '@/lib/types';
import { useLang } from './LangProvider';
import { Photo } from './Photo';

export function CategoryTiles({ categories, products }: { categories: Category[]; products: Product[] }) {
  const { t } = useLang();
  return (
    <section id="categories" className="categories">
      <h2>{t(ui.categories)}</h2>
      <ul>
        {categories.map((c) => {
          const cover = products.find((p) => p.id === c.cover);
          return (
            <li key={c.id}>
              <a href={`#${c.id}`}>
                {cover && <Photo product={cover} alt="" />}
                <span>{t(c.name)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
