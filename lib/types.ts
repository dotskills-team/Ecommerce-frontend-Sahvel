import type { CategoryId } from './categories';

export type Lang = 'en' | 'bn';

export type Product = {
  id: string;
  category: CategoryId;
  name: string;
  detail: string;
  fabric: string;
  /** whole taka */
  price: number;
  sizes: string[];
  /** names in public/photos, main photo first */
  photos: string[];
  /** light background colour that suits the piece */
  tint: string;
  /** the same texts in Bangla */
  bn: { name: string; detail: string; fabric: string };
};

type Hanging = {
  image: { width: number; height: number; /** hanger hook position, 0–1 */ hook: number };
  /** real-world height incl. hanger, in cm: keeps pieces in true proportion on the rail */
  cm: number;
};
export type RailPiece = Product & Hanging;
/** A piece of the 3D looks section. */
export type LookPiece = Omit<Product, 'category' | 'photos' | 'tint' | 'bn'> & Hanging;

export type Look = {
  id: string;
  title: string;
  wornBy: string;
  alt: string;
  productIds: string[];
};

export type CartLine = { productId: string; size: string; qty: number };
