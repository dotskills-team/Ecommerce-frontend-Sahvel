import { asset } from './asset';
import type { Product } from './types';

let list: Promise<Product[]> | undefined;

/** All products, for the bag and the chat. Read once, and only when needed, so the pages themselves stay small. */
export function loadProducts(): Promise<Product[]> {
  list ??= fetch(asset('/catalog.json')).then((res) => {
    if (!res.ok) throw new Error(`catalog: ${res.status}`);
    return res.json() as Promise<Product[]>;
  });
  list.catch(() => { list = undefined; });
  return list;
}
