const base = process.env.NEXT_PUBLIC_ASSET_BASE ?? '';
export const asset = (path: string) => `${base}${path}`;
