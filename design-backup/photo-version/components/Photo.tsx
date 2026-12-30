import { asset } from '@/lib/asset';
import type { Product } from '@/lib/types';

type Props = { product: Pick<Product, 'id' | 'focus'>; alt: string; eager?: boolean };

/** A product photo that fills its box and keeps the garment in view. */
export function Photo({ product, alt, eager }: Props) {
  return <img className="photo" src={asset(`/photos/${product.id}.webp`)} alt={alt} loading={eager ? 'eager' : 'lazy'} draggable={false} style={{ objectPosition: product.focus }} />;
}
