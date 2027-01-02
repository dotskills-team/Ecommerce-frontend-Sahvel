const base = process.env.NEXT_PUBLIC_ASSET_BASE ?? '';
export const asset = (path: string) => `${base}${path}`;
/** A name from public/photos, or the address of a photo uploaded in the dashboard. */
export const photo = (name: string) => (/^(\/|https:\/\/)/.test(name) ? name : asset(`/photos/${name}.webp`));
