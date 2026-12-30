/** Every text a customer reads exists in both languages. */
export type Text = { en: string; bn: string };

export type Product = {
  id: string;
  /** Category id */
  category: string;
  name: Text;
  detail: Text;
  /** whole taka */
  price: number;
  sizes: string[];
  /** Part of the photo that stays visible when it is cropped (CSS object-position) */
  focus?: string;
};

export type Category = { id: string; name: Text; /** product id */ cover: string };

/** A photo of a person and the pieces they are wearing. `photo` is a product id. */
export type Look = { id: string; name: Text; photo: string; productIds: string[] };

export type CartLine = { productId: string; size: string; qty: number };
