export type Product = {
  id: string;
  name: string;
  detail: string;
  fabric: string;
  /** whole taka */
  price: number;
  sizes: string[];
  image: { width: number; height: number; /** hanger hook position, 0–1 */ hook: number };
  /** real-world height incl. hanger, in cm: keeps pieces in true proportion on the rail */
  cm: number;
};

export type Look = {
  id: string;
  title: string;
  wornBy: string;
  alt: string;
  productIds: string[];
};

export type CartLine = { productId: string; size: string; qty: number };
