const base = process.env.NEXT_PUBLIC_ASSET_BASE ?? '';
export const asset = (path: string) => `${base}${path}`;
export const photo = (name: string) => asset(`/photos/${name}.webp`);
