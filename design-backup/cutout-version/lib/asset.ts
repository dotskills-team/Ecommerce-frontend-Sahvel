const base = process.env.NEXT_PUBLIC_ASSET_BASE ?? '';
export const asset = (path: string) => `${base}${path}`;
export const productImage = (p: { id: string }) => asset(`/products/${p.id}.webp`);
export const productBack = (p: { id: string }) => asset(`/products/${p.id}-b.webp`);
