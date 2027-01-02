export type Lang = 'en' | 'bn';

export type Product = {
  id: string;
  category: string;
  name: string;
  detail: string;
  fabric: string;
  /** whole taka */
  price: number;
  /** the price before a running sale; only set when there is one */
  was?: number;
  sizes: string[];
  /** the sizes in stock; not set in the sample data, where everything can be chosen */
  available?: string[];
  /** names in public/photos, main photo first */
  photos: string[];
  /** what buyers gave it, 1 to 5 */
  rating?: { average: number; count: number };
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
